export function mapPointerToImage(clientX, clientY, rect, width, height) {
    return {
        x: Math.max(0, Math.min(width - 1, Math.floor(((clientX - rect.left) / rect.width) * width))),
        y: Math.max(0, Math.min(height - 1, Math.floor(((clientY - rect.top) / rect.height) * height))),
    };
}

export function maskToImageData(mask, maskWidth, maskHeight, imageWidth = maskWidth, imageHeight = maskHeight,
    color = [252, 163, 17], alpha = 108) {
    const image = new ImageData(imageWidth, imageHeight);
    if (!mask || mask.length !== maskWidth * maskHeight) return image;
    for (let y = 0; y < imageHeight; y += 1) {
        const maskY = Math.min(maskHeight - 1, Math.floor(y * maskHeight / imageHeight));
        for (let x = 0; x < imageWidth; x += 1) {
            const maskIndex = maskY * maskWidth + Math.min(maskWidth - 1, Math.floor(x * maskWidth / imageWidth));
            if (!mask[maskIndex]) continue;
            const pixel = (y * imageWidth + x) * 4;
            image.data[pixel] = color[0];
            image.data[pixel + 1] = color[1];
            image.data[pixel + 2] = color[2];
            image.data[pixel + 3] = alpha;
        }
    }
    return image;
}

export function maskContainsPoint(mask, maskWidth, maskHeight, imageWidth, imageHeight, point) {
    if (!mask?.length || !imageWidth || !imageHeight) return false;
    const x = Math.floor(point.x * maskWidth / imageWidth);
    const y = Math.floor(point.y * maskHeight / imageHeight);
    return Boolean(mask[y * maskWidth + x]);
}

function solveLinearSystem(matrix, values) {
    const size = values.length;
    const rows = matrix.map((row, index) => [...row, values[index]]);
    for (let column = 0; column < size; column += 1) {
        let pivot = column;
        for (let row = column + 1; row < size; row += 1) {
            if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) pivot = row;
        }
        if (Math.abs(rows[pivot][column]) < 1e-10) return null;
        [rows[pivot], rows[column]] = [rows[column], rows[pivot]];
        const divisor = rows[column][column];
        for (let item = column; item <= size; item += 1) rows[column][item] /= divisor;
        for (let row = 0; row < size; row += 1) {
            if (row === column) continue;
            const factor = rows[row][column];
            for (let item = column; item <= size; item += 1) rows[row][item] -= factor * rows[column][item];
        }
    }
    return rows.map((row) => row[size]);
}

export function homographyForQuad(quad) {
    if (!quad || quad.length !== 4) return null;
    const source = [[0, 0], [1, 0], [1, 1], [0, 1]];
    const matrix = [];
    const values = [];
    source.forEach(([u, v], index) => {
        const { x, y } = quad[index];
        matrix.push([u, v, 1, 0, 0, 0, -u * x, -v * x]); values.push(x);
        matrix.push([0, 0, 0, u, v, 1, -u * y, -v * y]); values.push(y);
    });
    const result = solveLinearSystem(matrix, values);
    return result ? [...result, 1] : null;
}

export function mapThroughHomography(matrix, u, v) {
    if (!matrix || matrix.length !== 9) return null;
    const denominator = matrix[6] * u + matrix[7] * v + matrix[8];
    if (Math.abs(denominator) < 1e-10) return null;
    return { x: (matrix[0] * u + matrix[1] * v + matrix[2]) / denominator,
        y: (matrix[3] * u + matrix[4] * v + matrix[5]) / denominator };
}

function drawTexturedTriangle(context, texture, source, destination) {
    const [s0, s1, s2] = source;
    const [d0, d1, d2] = destination;
    const determinant = s0.x * (s1.y - s2.y) + s1.x * (s2.y - s0.y) + s2.x * (s0.y - s1.y);
    if (Math.abs(determinant) < 0.001) return;

    const a = (d0.x * (s1.y - s2.y) + d1.x * (s2.y - s0.y) + d2.x * (s0.y - s1.y)) / determinant;
    const c = (d0.x * (s2.x - s1.x) + d1.x * (s0.x - s2.x) + d2.x * (s1.x - s0.x)) / determinant;
    const e = (d0.x * (s1.x * s2.y - s2.x * s1.y) + d1.x * (s2.x * s0.y - s0.x * s2.y) + d2.x * (s0.x * s1.y - s1.x * s0.y)) / determinant;
    const b = (d0.y * (s1.y - s2.y) + d1.y * (s2.y - s0.y) + d2.y * (s0.y - s1.y)) / determinant;
    const d = (d0.y * (s2.x - s1.x) + d1.y * (s0.x - s2.x) + d2.y * (s1.x - s0.x)) / determinant;
    const f = (d0.y * (s1.x * s2.y - s2.x * s1.y) + d1.y * (s2.x * s0.y - s0.x * s2.y) + d2.y * (s0.x * s1.y - s1.x * s0.y)) / determinant;

    context.save();
    context.beginPath();
    context.moveTo(d0.x, d0.y); context.lineTo(d1.x, d1.y); context.lineTo(d2.x, d2.y);
    context.closePath(); context.clip();
    context.setTransform(a, b, c, d, e, f);
    context.drawImage(texture, 0, 0);
    context.restore();
}

export function warpTextureToQuad(context, texture, quad, columns = 18, rows = 18) {
    if (!quad || quad.length !== 4 || !quad.every((point) => Number.isFinite(point.x) && Number.isFinite(point.y))) return false;
    const homography = homographyForQuad(quad);
    if (!homography) return false;
    const destinationPoint = (u, v) => mapThroughHomography(homography, u, v);
    const sourcePoint = (u, v) => ({ x: u * texture.width, y: v * texture.height });
    for (let row = 0; row < rows; row += 1) {
        const v0 = row / rows; const v1 = (row + 1) / rows;
        for (let column = 0; column < columns; column += 1) {
            const u0 = column / columns; const u1 = (column + 1) / columns;
            const sTL = sourcePoint(u0, v0); const sTR = sourcePoint(u1, v0);
            const sBR = sourcePoint(u1, v1); const sBL = sourcePoint(u0, v1);
            const dTL = destinationPoint(u0, v0, quad); const dTR = destinationPoint(u1, v0, quad);
            const dBR = destinationPoint(u1, v1, quad); const dBL = destinationPoint(u0, v1, quad);
            drawTexturedTriangle(context, texture, [sTL, sTR, sBR], [dTL, dTR, dBR]);
            drawTexturedTriangle(context, texture, [sTL, sBR, sBL], [dTL, dBR, dBL]);
        }
    }
    return true;
}
