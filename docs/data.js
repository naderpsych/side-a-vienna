const styles=[
["Jazz","Saxophone, trumpet, piano & double bass","jazz|j"],
["Oldies","Guitar, piano, bass & backing vocals","oldies|old|o"],
["Classic Rock & Blues","Electric guitar, bass, drums & harmonica","classic rock|rock|blues|cr|classic rock & blues"],
["Alternative Rock","Electric guitars, bass & drums","alternative|alt|alt rock|alternative rock|90s"],
["Indie Rock","Guitar, bass, drums & keyboards","indie rock|ir"],
["Indie","Acoustic guitar, keyboards & percussion","indie"],
["Pop","Synth, guitar & electronic beats","pop|p"],
["Electronic","Synths, samplers & drum machines","electronic|elec|edm"],
["Soul","Organ, bass, horns & backing vocals","soul|r&b"],
["Israeli","Guitar, piano & percussion","israeli|hebrew|il|israel"],
["Classic Chanson","Accordion, piano & strings","chanson|french classic|fr classic"],
["Modern French","Keyboards, guitar & programmed beats","french modern|fr new|modern french"],
["Classic Arabic","Oud, qanun, violin & riq","arabic classic|ar classic|classical arabic"],
["Modern Arabic","Oud, darbuka, keyboards & bass","arabic modern|ar modern|modern arabic"],
["Latin","Guitar, piano, congas & trumpet","latin|latino"],
["Trip Hop","Sampler, bass & synths","trip hop"]]
const samples=[
['So What','Miles Davis','61PKavCOv7OLR1olgzSb4N',4,'American trumpeter and a pioneer of modal jazz.'],
['Stand by Me','Ben E. King','39c6MsGLWrvSuAHjmqfgPm',18,'American soul singer and former member of The Drifters.'],
['Dreams','Fleetwood Mac','1lbXEepatjRVjoG8pZMtdp',6,'British-American band with roots in the blues.'],
['No Surprises','Radiohead','4uBzDO9wmPEXBKhfwAlMFJ',23,'English band blending alternative rock and electronic music.'],
['R U Mine?','Arctic Monkeys','29tzJGvqJPTAFs6LXmsHoA',36,'Sheffield rock band fronted by Alex Turner.'],
['Holocene','Bon Iver','35KiiILklye1JRRctaLUb4',37,'Justin Vernon’s Wisconsin-based music project.'],
['Rolling in the Deep','Adele','1c8gk2PeTE04A1pIDH9YMk',1,'London singer-songwriter with deep soul influences.'],
['One More Time','Daft Punk','0DiWol3AO6WpXZgp0goxAV',32,'French duo known for combining house, disco and funk.'],
['Feeling Good','Nina Simone','30UPqy6vZBYU5YjNFjyg1Q',35,'American pianist and singer who brought classical technique to jazz and blues.'],
['סע לאט','אריק איינשטיין','4EzbthTNzKoMYpegV5Rxky',31,'Tel Aviv singer and actor who helped shape Israeli rock.'],
['La vie en rose','Édith Piaf','0pRvtzkB0tAS7KpIf69fRh',15,'Parisian singer and an iconic voice of French chanson.'],
['Alors on danse','Stromae, Kanye West','0HNhw1DSxgbCoTi3QIrNfW',40,'Belgian artist known for pairing Francophone storytelling with dance music.'],
['نسّم علينا الهوى · Saxophone Version','فيروز','5jf9tHH8yzfdGc6DpWwH49',25,'Lebanese singer known for her work with the Rahbani brothers.'],
['تملي معاك','عمرو دياب','6R09Cnlv39lCmT6S2x69fv',3,'Egyptian singer who blends Arabic music with Mediterranean pop.'],
['Chan Chan','Buena Vista Social Club','5sbw5zIz9ck2pOEDXUR0QU',14,'Cuban ensemble that brought son cubano to a new international audience.'],
['Teardrop','Massive Attack','2OpikLXibxnAEmeT6dK9dA',28,'Bristol collective central to the development of trip hop.'],
['Take Five','The Dave Brubeck Quartet','4H9awLuiTxrLgnLJp0EIX8',12,'American jazz quartet known for experimenting with time signatures.',0],
['Here Comes the Sun','The Beatles','6dGnYIeXmHdcikdzNNDMm2',0,'Liverpool quartet known for their evolving songwriting and studio experiments.',2],
['Back to Black','Amy Winehouse','7IY42JbaZ9EF3tfjaNKLtQ',9,'British songwriter influenced by jazz and 1960s soul.',8],
['Yellow','Coldplay','4uN69cKTAF5bHW7aZ0AXkn',30,'British rock band formed in London in the late 1990s.',3]
].map(([name,artist,id,art,bio,g],i)=>({name,artist,id,art,bio,code:styles[g??i][0],date:'',count:1}))
const titles=['Kind of Blue','Don’t Play That Song!','Rumours','OK Computer','AM','Bon Iver, Bon Iver','21','Discovery','I Put a Spell on You','Drive Slowly','La vie en rose','Alors on danse','Kifak Inta','Tamally Maak','Buena Vista Social Club','Mezzanine','Time Out','Abbey Road','Back to Black','Parachutes']
samples.forEach((t,i)=>t.album=titles[i])
Object.assign(samples[12],{artist:'Fairuz',name:'Kifak Inta',id:'6UIMEMWX8oHXfdlY53Qwq8',art:15})
for(let [name,id,album,art,artist='Fairuz'] of [
['Al Bostah','2FvdrRlUZaXkvZjeuKwpsH','Sings Ziad Rahbani',25],
['Oudak Rannan','4akKqzEtSmU1C69pUuTLdX','Sings Ziad Rahbani',25],
['Saaltak Habiby','2tTifBkEXqJ039o3jKcej7','Fairouz World, Pt. 1',10],
['Habbaitak Be El Saif','2D0YEtjOF8ujYOxPNetfBY','Habbaitak Be El Saif',20],
['Enta Omri, Pt. 6','3SwaKWhCVY6jYgwJqE2u1W','Enta Omri (Live)',9,'Umm Kulthum'],
['Enta Omri, Pt. 7','7y5ElfrrtysRElIv7sjlpA','Enta Omri (Live)',9,'Umm Kulthum']])
 samples.push({name,artist,album,art,id,date:'',count:1,code:styles[12][0],bio:artist==='Fairuz'?samples[12].bio:'Egyptian singer celebrated for expressive, long-form performances.'})
const repeatName='On Repeat'
function parse(text,sep){
 let row=[],cell='',quoted=false,out=[]
 text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')+'\n'
 for(let i=0;i<text.length;i++){let ch=text[i]
 if(ch==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++}else quoted=!quoted}
 else if(!quoted&&(ch===sep||ch==='\n')){row.push(cell.trim());cell='';if(ch==='\n'){if(row.some(Boolean))out.push(row);row=[]}}
 else cell+=ch}
 if(quoted)throw Error('Unclosed quotation marks in the file.')
 return out
}
function iso(d=''){let m=d.match(/^(\d{1,4})[-./](\d{1,2})[-./](\d{1,4})/);if(!m)return '';let [,y,mo,day]=m;if(y.length<4)[day,y]=[y,day];if(+mo>12)[day,mo]=[mo,day];if(y.length===2)y='20'+y;return y+'-'+mo.padStart(2,'0')+'-'+day.padStart(2,'0')}
function importRows(csv,tsv){
 let src=parse(csv,csv.split('\n')[0].includes(';')?';':','),ids=new Map(),out=new Map()
 let tsvAlbums=new Map();for(let [n,id,title,album] of parse(tsv,'\t')){if(album)tsvAlbums.set(+n,album);let m=id?.match(/(?:^|track[/:])([a-zA-Z0-9]{22})(?:$|[?#])/);if(m&&/^\d+$/.test(n))ids.set(+n,m[1])}
 if(!ids.size)throw Error('No valid Spotify IDs found in the TSV.')
 let ai=src[0]?.findIndex(s=>/^(album|album[ _-]?(name|title)|אלבום|שם האלבום)$/i.test(s)),ti=src[0]?.findIndex(s=>/^track[ _-]?(no|number|position)$/i.test(s));let ci=src[0]?.findIndex(s=>/count|times|repeat|חזר|מספר זיהויים/i.test(s))??-1
 for(let r of src){
 let [n,name,artist,raw,date]=r;if(!/^\d+$/.test(n)||!name||!artist)continue
 let id=ids.get(+n),key=id||[name,artist].join('|').toLowerCase(),code=raw?.replace(/\?/g,'').trim()||'Unsorted',count=ci>=5?Math.max(1,+r[ci]||(/true|yes|כן/i.test(r[ci])?2:1)):1
 let t=out.get(key),d=iso(date)
 if(t){t.count+=count;if(d&&(!t.date||d<t.date))t.date=d;continue}
 out.set(key,{album:ai>=5?r[ai]:tsvAlbums.get(+n),order:ti>=5?Number(r[ti]):0,name,artist,id,code,uncertain:raw?.includes('?'),date:d,count,art:[...name+artist].reduce((h,c)=>(h*31+c.charCodeAt(0))%45,0)})
 }
 if(!out.size||![...out.values()].some(t=>t.id))throw Error('No matches found. Check the row numbers and columns.')
 return [...out.values()]
}
function guess(code){return styles.find(([g,,a])=>g===code||a.split('|').includes(code.toLowerCase().replace(/[_-]/g,' ')))?.[0]||code}
let saved;try{saved=JSON.parse(localStorage.getItem('sideA'))}catch{}
const built=typeof myCollection!=='undefined'?myCollection:[]
let demo=!saved&&!built.length,tracks=saved?.tracks||(built.length?built:samples),labels=saved?.labels||{}
const genre=t=>Object.hasOwn(labels,t.code)?labels[t.code]:guess(t.code)
function genres(){let gs=[...new Set(tracks.map(genre))];if(tracks.some(t=>t.count>1)&&!gs.includes(repeatName))gs.unshift(repeatName);return gs}
function inGroup(g){return tracks.filter(t=>!g||genre(t)===g||g===repeatName&&t.count>1)}
function coords(n){return [40+n%15*107, [165,356,549][Math.floor(n/15)],98,110]}
