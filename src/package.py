from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root = Path(__file__).resolve().parent
files = ['index.html','main.js','calibration.js','anthropometry.js','research.js','review.json','REVIEW.md','scene.js','raster.js','weight.js','bar.js','coach.js','rig.js','motion.js','clearance.js','lower.js','extra.js','study.js','stations.js','upper.js','legs.js','details.js','moreThumbs.js','portability.mjs','package-content.js','contact.mjs','cable.js','test.mjs','style.css','build.mjs','geo.bin','data.json','README.md','package.json','package-lock.json','package.py']
with ZipFile(root / 'KineLab-source.zip','w',ZIP_DEFLATED) as archive:
    for file in [root / f for f in files] + list((root / 'thumbs').glob('*.png')):
        archive.write(file,Path('KineLab') / file.relative_to(root))
