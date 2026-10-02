import fs from 'fs';
import path from 'path';
import https from 'https';

const isWin = process.platform === 'win32';
const isMac = process.platform === 'darwin';

let releaseName = 'yt-dlp';
let localFileName = 'yt-dlp';

if (isWin) {
  releaseName = 'yt-dlp.exe';
  localFileName = 'yt-dlp.exe';
} else if (isMac) {
  releaseName = 'yt-dlp_macos';
  localFileName = 'yt-dlp';
}

const binDir = path.resolve('bin');
const destPath = path.join(binDir, localFileName);

if (!fs.existsSync(binDir)) {
  fs.mkdirSync(binDir, { recursive: true });
}

if (fs.existsSync(destPath) && fs.statSync(destPath).size > 1000000) {
  console.log(`yt-dlp binary already exists at ${destPath} (${(fs.statSync(destPath).size / 1024 / 1024).toFixed(1)} MB)`);
  process.exit(0);
}

const downloadUrl = `https://github.com/yt-dlp/yt-dlp/releases/latest/download/${releaseName}`;
console.log(`Downloading ${releaseName} from ${downloadUrl}...`);

function download(url, dest) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302 || res.statusCode === 307 || res.statusCode === 308) {
        if (!res.headers.location) {
          return reject(new Error('Redirect location missing'));
        }
        return download(res.headers.location, dest).then(resolve).catch(reject);
      }

      if (res.statusCode !== 200) {
        return reject(new Error(`Download failed with HTTP ${res.statusCode}`));
      }

      const fileStream = fs.createWriteStream(dest);
      res.pipe(fileStream);

      fileStream.on('finish', () => {
        fileStream.close();
        try {
          if (!isWin) {
            fs.chmodSync(dest, 0o755);
          }
        } catch (e) {
          console.warn('chmod warning:', e.message);
        }
        console.log(`Successfully installed yt-dlp to ${dest}`);
        resolve();
      });

      fileStream.on('error', (err) => {
        fs.unlink(dest, () => {});
        reject(err);
      });
    }).on('error', reject);
  });
}

download(downloadUrl, destPath)
  .then(() => process.exit(0))
  .catch((err) => {
    console.warn(`yt-dlp download failed during build: ${err.message}. Runtime fallback will be used.`);
    process.exit(0);
  });
