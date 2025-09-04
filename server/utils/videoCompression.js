import ffmpeg from 'fluent-ffmpeg';
import { promises as fs } from 'fs';
import path from 'path';

export const compressVideo = async (inputPath) => {
    const outputPath = path.join(path.dirname(inputPath), `compressed_${path.basename(inputPath)}`);
    
    return new Promise((resolve, reject) => {
        ffmpeg(inputPath)
            .videoCodec('libx264')
            .size('720x?') // Resize to 720p while maintaining aspect ratio
            .videoBitrate('1000k') // Lower bitrate for smaller file size
            .on('end', () => resolve(outputPath))
            .on('error', (err) => reject(err))
            .save(outputPath);
    });
};
