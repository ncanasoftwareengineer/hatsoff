const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const outputDirs = [
  path.join(rootDir, 'ocr-assets'),
  path.join(rootDir, 'dist', 'ocr-assets')
];

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) {
    return;
  }

  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function ensureAssetCopies() {
  const sourceRoots = [
    path.join(rootDir, 'node_modules', 'tesseract.js', 'dist'),
    path.join(rootDir, 'node_modules', 'tesseract.js-core'),
    path.join(rootDir, 'node_modules', 'pdfjs-dist', 'legacy', 'build'),
    path.join(rootDir, 'node_modules', 'mammoth')
  ];

  for (const outputDir of outputDirs) {
    fs.mkdirSync(outputDir, { recursive: true });

    for (const sourceRoot of sourceRoots) {
      if (fs.existsSync(sourceRoot)) {
        copyRecursive(sourceRoot, path.join(outputDir, path.basename(sourceRoot)));
      }
    }

    fs.mkdirSync(path.join(outputDir, 'tesseract'), { recursive: true });
    fs.mkdirSync(path.join(outputDir, 'tesseract-core'), { recursive: true });
    fs.mkdirSync(path.join(outputDir, 'tesseract-lang'), { recursive: true });
    fs.mkdirSync(path.join(outputDir, 'pdfjs'), { recursive: true });
    fs.mkdirSync(path.join(outputDir, 'mammoth'), { recursive: true });

    const workerSrc = path.join(rootDir, 'node_modules', 'tesseract.js', 'dist', 'worker.min.js');
    const workerDest = path.join(outputDir, 'tesseract', 'worker.min.js');
    if (fs.existsSync(workerSrc)) {
      fs.copyFileSync(workerSrc, workerDest);
    }

    const coreFiles = fs.readdirSync(path.join(rootDir, 'node_modules', 'tesseract.js-core'));
    for (const file of coreFiles) {
      if (/tesseract-core.*\.(js|wasm)$/i.test(file)) {
        const srcPath = path.join(rootDir, 'node_modules', 'tesseract.js-core', file);
        const destPath = path.join(outputDir, 'tesseract-core', file);
        fs.copyFileSync(srcPath, destPath);
      }
    }

    const pdfFiles = [
      'pdf.mjs',
      'pdf.worker.mjs'
    ];
    for (const file of pdfFiles) {
      const srcPath = path.join(rootDir, 'node_modules', 'pdfjs-dist', 'legacy', 'build', file);
      if (fs.existsSync(srcPath)) {
        fs.copyFileSync(srcPath, path.join(outputDir, 'pdfjs', file));
      }
    }

    const mammothSrc = path.join(rootDir, 'node_modules', 'mammoth', 'mammoth.browser.min.js');
    if (fs.existsSync(mammothSrc)) {
      fs.copyFileSync(mammothSrc, path.join(outputDir, 'mammoth', 'mammoth.browser.min.js'));
    }

    const trainedDataSrc = path.join(rootDir, 'eng.traineddata');
    if (fs.existsSync(trainedDataSrc)) {
      fs.copyFileSync(trainedDataSrc, path.join(outputDir, 'tesseract-lang', 'eng.traineddata'));
      fs.copyFileSync(trainedDataSrc, path.join(outputDir, 'tesseract-lang', 'eng.traineddata.gz'));
    }
  }

  console.log(`OCR assets copied to ${outputDirs.join(', ')}`);
}

ensureAssetCopies();
