import {unzipSync} from 'fflate'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const entry=readFileSync('dist/index.html')
const code=entry.toString()
const markup=code.replace(/<script>[\s\S]*?<\/script>/ig,'')
assert((code.match(/data:image\/png;base64,/g)||[]).length>=12,'Missing embedded thumbnails')
assert(!/<(?:script|iframe|img)\b[^>]*\s(?:src|href)=["'](?!data:)/i.test(markup),'Unexpected runtime dependency')
assert(!/@import\s+["']|url\(\s*["']?https?:/i.test(markup),'Remote CSS dependency')
assert(code.includes('俯身反握划船')||code.includes('underRow'))
import {createPackage} from './package-content.js'
const zip=createPackage(entry)
const unpacked=unzipSync(zip)
assert(entry.equals(unpacked['index.html']))
writeFileSync('dist/KineLab-Deploy.zip',zip)
console.log('Verified portable HTML and ZIP',entry.length,zip.length)
