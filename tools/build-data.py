#!/usr/bin/env python3
"""Generator data game dari historical-content-mapping-id-ar.json.
Jalankan: python3 tools/build-data.py  (hasil ditulis ke src/data/ dan docs/)
Konten sejarah TIDAK ditulis di sini: semua kartu/kosakata bab diambil dari JSON sumber."""
import json, os, re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=json.load(open(os.path.join(ROOT,'tools','source-mapping.json')))
OUT=os.path.join(ROOT,'src','data'); os.makedirs(OUT,exist_ok=True)
W=lambda n,o: json.dump(o,open(os.path.join(OUT,n),'w'),ensure_ascii=False,indent=1)
pad=lambda n:f"{n:02d}"

# ---------- NPC (21) ----------
NPC=[ # id, slug, role_id, role_ar, personality
(1,"pedagang_laki","Pedagang","تَاجِرٌ","ramah dan suka bercerita"),
(2,"penduduk_kota_perempuan","Penduduk Kota","سَاكِنَةٌ","hangat dan sabar"),
(3,"musafir_laki","Musafir","مُسَافِرٌ","penuh rasa ingin tahu"),
(4,"pengrajin_perempuan","Pengrajin","حِرَفِيَّةٌ","teliti dan ceria"),
(5,"penjaga_tempat_laki","Penjaga Tempat","حَارِسٌ","tegas tetapi baik hati"),
(6,"guru_perempuan","Guru","مُعَلِّمَةٌ","tenang dan suka menjelaskan"),
(7,"anak_kecil_laki","Anak Kecil","وَلَدٌ","lincah dan ceria"),
(8,"petani_perempuan","Petani","فَلَّاحَةٌ","pekerja keras dan ramah"),
(9,"penggembala_laki","Penggembala","رَاعٍ","santai dan penyayang hewan"),
(10,"pelaut_perempuan","Pelaut","بَحَّارَةٌ","pemberani dan periang"),
(11,"penjaga_sumur_laki","Penjaga Sumur","حَارِسُ البِئْرِ","ramah dan dermawan"),
(12,"penjual_makanan","Penjual Makanan","بَائِعَةُ الطَّعَامِ","riang dan murah senyum"),
(13,"pembawa_pesan","Pembawa Pesan","حَامِلُ الرِّسَالَةِ","cekatan dan bersemangat"),
(14,"pemandu_jalur","Pemandu Jalur","دَلِيلَةُ الطَّرِيقِ","tenang dan paham peta"),
(15,"penjaga_arsip","Penjaga Arsip","أَمِينُ الأَرْشِيفِ","teliti dan pendiam"),
(16,"penulis_catatan","Penulis Catatan Sejarah","كَاتِبَةُ السِّجِلَّاتِ","cermat dan penuh perhatian"),
(17,"penduduk_kota_laki","Penduduk Kota","سَاكِنٌ","ramah dan suka mengobrol"),
(18,"petani_kurma","Petani Kurma","فَلَّاحَةُ النَّخِيلِ","hangat dan murah hati"),
(19,"pelaut_laki","Pelaut","بَحَّارٌ","tenang dan berpengalaman"),
(20,"penggembala_perempuan","Penggembala","رَاعِيَةٌ","lembut dan sabar"),
(21,"penjaga_sumur_perempuan","Penjaga Sumur","حَارِسَةُ البِئْرِ","ramah dan penolong"),
]
npcs=[]
for n,slug,rid,rar,pers in NPC:
    npcs.append(dict(id=f"npc_{pad(n)}",slug=slug,fictional=True,name={"id":rid,"ar":rar},personality={"id":pers},
      portraitAsset=f"npc_{pad(n)}_{slug}_portrait",spriteAsset=f"npc_{pad(n)}_{slug}_sprite",
      note={"id":"Karakter fiktif; bukan tokoh sejarah.","ar":"شخصية خيالية؛ وليست شخصية تاريخية."}))
W('npc.json',npcs)

# ---------- Players ----------
PL=[("a1","Malik","male"),("a2","Zayd","male"),("a3","Harits","male"),("a4","Salim","male"),("b1","Aisyah","female"),("b2","Khadijah","female"),("b3","Ruqayyah","female"),("b4","Fatimah","female")]
players=[dict(id=f"player_{g}_{c}",code=c,nickname=n,gender=g,fictional=True,
  portraitAsset=f"player_{c}_portrait",frontAsset=f"player_{c}_front",sideAsset=f"player_{c}_side") for c,n,g in PL]
W('players.json',players)

# ---------- Worlds & areas ----------
WORLD_META={1:("world_01","Arabia Before Islam",1),2:("world_02","The Early Life",2),3:("world_03","The First Revelation",3),4:("world_04","The Struggle in Makkah",4),5:("world_05","The Journey of Faith",5),6:("world_06","The Birth of Madinah",6),7:("world_07","The Early Islamic Community",7)}
# posisi pin pada map_master (hasil crop 1390x818 dari Peta_Mesin_Waktu_Arab_yang_Hangat.png), dalam persen
MAPPOS={1:(7.2,64.5),2:(21.2,39.7),3:(39.8,24.2),4:(68.2,31.2),5:(78.9,56.8),6:(57.8,65.9),7:(30.6,76.9)}
# worldNo: [(areaKey, name_id, name_ar, name_en, npcNo, objectKey)]
AREAS={
1:[("market","Pasar tradisional","السُّوقُ","The Market",1,"dates"),("settlement","Permukiman","المَسَاكِنُ","The Settlement",2,"pottery"),("camp","Perkemahan gurun","المُخَيَّمُ","The Desert Camp",9,"waterbag"),("trade","Jalur perdagangan","طَرِيقُ التِّجَارَةِ","The Trade Route",3,"camel"),("craft","Area pertukangan","الصِّنَاعَةُ","The Crafting Area",4,"tools")],
2:[("makkah","Permukiman Makkah","مَكَّةُ","Makkah",17,"lantern"),("bani_saad","Lingkungan Bani Sa'ad","بَنُو سَعْدٍ","Bani Sa'ad",7,"sheep"),("grazing","Padang penggembalaan","مَرَاعِي","Grazing Field",20,"staff"),("trade_sham","Jalur dagang menuju Syam","طَرِيقُ الشَّامِ","Trade Route to Sham",1,"bag"),("kaaba","Kawasan Ka'bah","الكَعْبَةُ","Ka'bah Area",14,"carpet")],
3:[("mountain","Lingkungan pegunungan","بِيئَةُ الجِبَالِ","Mountain Environment",6,"waterbag"),("path","Jalur pendakian","طَرِيقُ الصُّعُودِ","Mountain Path",14,"staff"),("archive","Ruang arsip pengetahuan","أَرْشِيفُ المَعْرِفَةِ","Knowledge Archive",15,"paper")],
4:[("streets","Jalan-jalan Makkah","شَوَارِعُ مَكَّةَ","Streets of Makkah",17,"lantern"),("settlement","Permukiman penduduk","مَسَاكِنُ السُّكَّانِ","Residential Settlement",2,"pottery"),("courtyard","Halaman rumah","فِنَاءُ البَيْتِ","House Courtyard",13,"basket"),("market","Pasar Makkah","سُوقُ مَكَّةَ","Makkah Market",12,"dates")],
5:[("desert","Jalur perjalanan gurun","طَرِيقُ الصَّحْرَاءِ","Desert Route",3,"camel"),("coast","Kawasan pesisir","المِنْطَقَةُ السَّاحِلِيَّةُ","Coastal Area",10,"boat"),("habasyah","Lingkungan Habasyah","الحَبَشَةُ","Habasyah",19,"food"),("boycott","Kawasan pemboikotan","مِنْطَقَةُ المُقَاطَعَةِ","Boycott Area",2,"basket"),("thaif","Wilayah Thaif","الطَّائِفُ","Thaif",8,"food"),("isra","Ruang narasi Isra Mikraj","غُرْفَةُ سَرْدِ الإِسْرَاءِ وَالمِعْرَاجِ","Isra Mikraj Narrative Room",16,"map")],
6:[("hijrah","Jalur hijrah","طَرِيقُ الهِجْرَةِ","The Hijrah Route",14,"bag"),("thawr","Kawasan Gua Tsur","غَارُ ثَوْرٍ","The Cave of Thawr",5,"lantern"),("quba","Permukiman Quba","قُبَاءُ","Quba Settlement",21,"pottery"),("yatsrib","Kota Yatsrib","يَثْرِبُ","Yatsrib",17,"carpet"),("dates","Perkebunan kurma","بَسَاتِينُ النَّخِيلِ","Date Palm Groves",18,"dates"),("well","Sumur dan lingkungan masyarakat","البِئْرُ وَالمُجْتَمَعُ","The Well and the Community",11,"well")],
7:[("market","Pasar dan perkebunan","السُّوقُ وَالبَسَاتِينُ","Market and Orchards",1,"scale"),("mosque","Lingkungan masjid sederhana","بِيئَةُ المَسْجِدِ البَسِيطِ","Simple Masjid Environment",4,"carpet"),("center","Pusat kegiatan masyarakat","مَرْكَزُ المُجْتَمَعِ","Community Center",17,"basket"),("settlement","Permukiman Madinah","مَسَاكِنُ المَدِينَةِ","Madinah Settlement",2,"pottery"),("learning","Area pembelajaran","مَجْلِسُ التَّعْلِيمِ","Learning Area",6,"vocabcard"),("archive","Ruang arsip sejarah","أَرْشِيفُ التَّارِيخِ","Historical Archive",15,"scroll")],
}
# chapter -> area key (di dunianya)
CH_AREA={1:"market",2:"makkah",3:"trade_sham",4:"archive",5:"mountain",6:"courtyard",7:"streets",8:"market",9:"settlement",10:"streets",11:"coast",12:"desert",13:"boycott",14:"habasyah",15:"thaif",16:"isra",17:"yatsrib",18:"hijrah",19:"quba",20:"learning",21:"center",22:"archive",23:"mosque"}
# objek dari asset sheet (hlm PDF 51)
OBJ={ # key: (assetSlug, folder, name_id, name_ar, vocab_id, vocab_ar)
"pottery":("pottery","daily-life","Tembikar (kendi)","فَخَّارٌ","kendi","جَرَّةٌ"),
"basket":("basket","daily-life","Keranjang anyaman","سَلَّةٌ مَنْسُوجَةٌ","keranjang","سَلَّةٌ"),
"dates":("dates-wheat","daily-life","Kurma dan gandum","تَمْرٌ وَقَمْحٌ","kurma","تَمْرٌ"),
"carpet":("cloth-carpet","daily-life","Kain dan karpet","قُمَاشٌ وَسَجَّادٌ","karpet","سَجَّادَةٌ"),
"scale":("trade-scale","daily-life","Timbangan perdagangan","مِيزَانُ التِّجَارَةِ","timbangan","مِيزَانٌ"),
"tools":("craft-tools","daily-life","Peralatan pertukangan","أَدَوَاتُ الحِرَفِ","palu","مِطْرَقَةٌ"),
"waterbag":("water-bag","daily-life","Kantong air (mizwah)","قِرْبَةُ المَاءِ","kantong air","قِرْبَةٌ"),
"lantern":("lantern","daily-life","Lentera sederhana","فَانُوسٌ بَسِيطٌ","lentera","فَانُوسٌ"),
"scroll":("scroll","historical-knowledge","Gulungan catatan sejarah","لَفَافَةُ التَّارِيخِ","kertas","وَرَقَةٌ"),
"map":("travel-map","historical-knowledge","Peta perjalanan","خَرِيطَةُ الرِّحْلَةِ","peta","خَرِيطَةٌ"),
"vocabcard":("vocab-card","historical-knowledge","Kartu mufradat Bahasa Arab","بِطَاقَةُ المُفْرَدَاتِ","buku","كِتَابٌ"),
"paper":("scroll","historical-knowledge","Gulungan catatan sejarah","لَفَافَةُ التَّارِيخِ","kertas","وَرَقَةٌ"),
"bag":("travel-bag","exploration","Tas perjalanan","حَقِيبَةُ السَّفَرِ","tas","حَقِيبَةٌ"),
"staff":("staff","exploration","Tongkat musafir","عَصَا المُسَافِرِ","tongkat","عَصًا"),
"food":("food-supplies","exploration","Bekal makanan","زَادُ السَّفَرِ","bekal","زَادٌ"),
"camel":("camel","exploration","Unta","جَمَلٌ","unta","جَمَلٌ"),
"sheep":("sheep","exploration","Domba","خَرُوفٌ","domba","خَرُوفٌ"),
"boat":("wooden-boat","exploration","Kapal kayu","سَفِينَةٌ خَشَبِيَّةٌ","kapal","سَفِينَةٌ"),
"well":("well","exploration","Sumur","بِئْرٌ","sumur","بِئْرٌ"),
}
areas=[];worlds=[];vocab=[];items=[];objects_assets={}
for wn,(wid,wen,_) in WORLD_META.items():
    sw=SRC['worlds'][wn-1]; lst=AREAS[wn]
    ids=[f"area_w{pad(wn)}_{k}" for k,*_ in lst]
    for i,(k,nid,nar,nen,npcno,okey) in enumerate(lst):
        aid=ids[i]; slug,folder,oid,oar,vid,var=OBJ[okey]
        objid=f"obj_w{pad(wn)}_{k}"
        vkey=f"vocab_obj_{slug.replace('-','_')}_{okey}"
        if not any(v['id']==vkey for v in vocab):
            vocab.append(dict(id=vkey,source="object",word={"id":vid,"ar":var},worldId=wid,chapterId=None))
        objects_assets[slug]=(folder,oid,oar)
        exits=[]
        if i>0: exits.append(dict(to=ids[i-1],x=4,y=52,w=9,h=16,side="left"))
        if i<len(lst)-1: exits.append(dict(to=ids[i+1],x=87,y=52,w=9,h=16,side="right"))
        areas.append(dict(id=aid,worldId=wid,key=k,name={"id":nid,"ar":nar,"en":nen},envAsset=f"env_w{pad(wn)}_{k}",
          npc=dict(id=f"npc_{pad(npcno)}",x=27,y=60,w=11,h=30),
          walkable=dict(x1=6,y1=62,x2=94,y2=92),start=dict(x=15,y=80),
          objects=[dict(id=objid,kind="vocab",x=66,y=64,w=10,h=14,assetId=f"obj_{slug.replace('-','_')}",vocabId=vkey,
                        name={"id":oid,"ar":oar},xp_key="object")],
          missionObjectSlots=dict(x=44,y=66,w=9,h=13,gap=11),
          exits=exits))
    chs=[c for c in SRC['chapters'] if c['world']==wn]
    worlds.append(dict(id=wid,order=wn,name={"id":sw['name']['id'],"ar":sw['name']['ar'],"en":wen},
      chapters=[f"chapter_{pad(c['chapter'])}" for c in chs],areas=ids,startArea=ids[0],
      mapMarker=dict(x=MAPPOS[wn][0],y=MAPPOS[wn][1]),
      finalChallenge=dict(id=f"final_{wid}",description=sw['final_challenge']),
      portal=dict(nextWorld=(f"world_{pad(wn+1)}" if wn<7 else None),rewardXp=sw['portal']['reward_xp']),
      stampAsset=f"stamp_{wid}",mapAsset=f"map_w{pad(wn)}_overview" if wn in (1,2,5,6) else None,
      music="world-theme-"+str(wn),ambience={1:"marketplace-ambience",2:"birds-ambience",3:"desert-wind",4:"marketplace-ambience",5:"ocean-waves",6:"birds-ambience",7:"birds-ambience"}[wn]))
W('worlds.json',worlds)

# ---------- Missions, historical content, vocab, challenges ----------
ar_by_area={a['key']+str(a['worldId']):a for a in areas}
def area_of(wn,key): return next(a for a in areas if a['worldId']==f"world_{pad(wn)}" and a['key']==key)
SACRED={5,16}      # musik dihentikan; hanya ambience alam
SENSITIVE={12,20,21,22,23}
def keyword_asset(t):
    t=t.lower()
    for k,v in (("peta","travel-map"),("lencana","knowledge-badge"),("kartu","chronology-card"),("jurnal","scroll"),("catatan","trade-notes")):
        if k in t: return v
    return "scroll"
hist=[];missions=[];challenges=[];prev_by_world={}
for c in SRC['chapters']:
    n=c['chapter']; wn=c['world']; wid=f"world_{pad(wn)}"; cid=f"chapter_{pad(n)}"
    a=area_of(wn,CH_AREA[n]); g=c['gameplay']
    cards=[]
    for j,h in enumerate(c['history_cards'],1):
        cards.append(dict(id=f"card_ch{pad(n)}_{j}",srcId=h['id'],chapterId=cid,worldId=wid,
          title={"id":f"{c['title']['id']} ({j}/{len(c['history_cards'])})","ar":f"{c['title']['ar']} ({j}/{len(c['history_cards'])})"},
          text=h['text'],printedPages=h['printed_pages'],pdfPages=h['pdf_pages'],type=h['type'],
          validation="paraphrase_unverified"))
    hist.append(dict(id=cid,chapter=n,worldId=wid,title=c['title'],period=c['period'],locations=c['historical_locations'],
      printedPages=c['source']['printed_pages'],pdfPages=c['source']['pdf_pages'],cards=cards,
      editorialNote=c.get('editorial_note_id'),reviewStatus=c.get('review_status')))
    vids=[]
    for v in g['vocabulary']:
        vid=f"vocab_ch{pad(n)}_{re.sub(r'[^a-z0-9]+','_',v['id'].lower())}"
        vocab.append(dict(id=vid,source="chapter",word={"id":v['id'],"ar":v['ar']},worldId=wid,chapterId=cid)); vids.append(vid)
    mid=f"mission_ch{pad(n)}_01"
    item_id=f"item_ch{pad(n)}_collectible"
    items.append(dict(id=item_id,category="historical_knowledge",assetId="obj_"+keyword_asset(g['collectible']['id']).replace('-','_'),
      name=g['collectible'],desc=dict(id=f"Kartu permainan fiktif untuk Bab {n}. Bukan artefak asli.",ar=f"بطاقة لعبة خيالية للباب {n}. ليست أثرًا حقيقيًا."),
      worldId=wid,missionId=mid,interaction="mission_object",type="mission_object",fictional=True,source={"chapter":cid,"printedPages":c['source']['printed_pages']}))
    prereq=[prev_by_world[wid]] if wid in prev_by_world else []
    prev_by_world[wid]=mid
    missions.append(dict(id=mid,worldId=wid,chapterId=cid,areaId=a['id'],title=c['mission_title'],
      historicalContext=dict(id=f"{c['title']['id']} — {c['period']['id']}",ar=f"{c['title']['ar']} — {c['period']['ar']}"),
      sourceRef=dict(printedPages=c['source']['printed_pages'],pdfPages=c['source']['pdf_pages']),
      instructions=g['mission'],npcId=a['npc']['id'],
      objects=[dict(id=f"mobj_ch{pad(n)}",itemId=item_id,name=g['collectible'])],
      objectives=["talk","cards","find","challenge"],challengeId=f"challenge_ch{pad(n)}",
      reward=dict(xp=g['xp'],itemId=item_id),prerequisites=prereq,
      completion="all_objectives_done",sacred=(n in SACRED),sensitive=(n in SENSITIVE),
      mainMission=True,narrativeNote=g['fictional_npc_and_area']))
    challenges.append(dict(id=f"challenge_ch{pad(n)}",missionId=mid,kind="vocab_mix",vocabIds=vids,questionCount=len(vids)))
# mission objects placed in areas (kecil geser)
for m in missions:
    a=next(x for x in areas if x['id']==m['areaId'])
    k=len(a.setdefault('missionObjects',[]))
    s=a['missionObjectSlots']
    a['missionObjects'].append(dict(id=m['objects'][0]['id'],missionId=m['id'],itemId=m['objects'][0]['itemId'],x=s['x']+k*s['gap'],y=s['y'],w=s['w'],h=s['h']))
for a in areas: a.pop('missionObjectSlots',None)
W('areas.json',areas); W('missions.json',missions); W('items.json',items)
W('historical-content.json',dict(project=SRC['project'],version=SRC['version'],source=SRC['source'],scope=SRC['scope'],rules=SRC['rules'],prologue=SRC['prologue'],chapters=hist))
W('vocabulary.json',vocab)

# final challenges + timeline
def first_sentence(t):
    s=re.split(r'(?<=[.!?؟])\s',t.strip())[0]
    return s if len(s)<=95 else s[:92].rstrip()+'…'
for w in worlds:
    chs=[h for h in hist if h['worldId']==w['id']]
    if len(chs)>=3:
        tl=[dict(id=h['id'],label=h['title']) for h in chs]; basis="chapters"
    else:
        cards=[cd for h in chs for cd in h['cards']][:6]
        tl=[dict(id=cd['id'],label=dict(id=first_sentence(cd['text']['id']),ar=first_sentence(cd['text']['ar']))) for cd in cards]; basis="cards"
    vids=[v['id'] for v in vocab if v['worldId']==w['id'] and v['source']=='chapter']
    challenges.append(dict(id=w['finalChallenge']['id'],worldId=w['id'],kind="final",vocabIds=vids,passRatio=0.7,
        timeline=dict(basis=basis,items=tl,prompt=dict(id="Urutkan sesuai urutan pembahasan dalam buku.",ar="رتّب حسب ترتيب عرض الكتاب."))))
W('challenges.json',challenges)

# ---------- Dialogues ----------
dlg=[]
for npc in npcs:
    dlg.append(dict(id=f"dlg_{npc['id']}_greeting",npcId=npc['id'],
      lines=[dict(id=f"Halo, Penjelajah Waktu! Aku {npc['name']['id']} di sini. Senang bertemu denganmu!",
                  ar=f"مَرْحَبًا يَا مُسْتَكْشِفَ الزَّمَنِ! أَنَا {npc['name']['ar']}. تَشَرَّفْتُ بِلِقَائِكَ!")],
      type="fictional_educational"))
W('dialogues.json',dlg)

# ---------- Achievements ----------
ACH=[("first_discovery","First Discovery","الاكتشاف الأول","Temukan objek pertamamu.","اعثر على أول شيء."),
("young_explorer","Young Explorer","مستكشف ناشئ","Selesaikan misi pertama.","أكمل أول مهمة."),
("knowledge_seeker","Knowledge Seeker","باحث عن المعرفة","Temukan 10 catatan pengetahuan.","اكتشف 10 بطاقات معرفة."),
("arabic_learner","Arabic Learner","متعلم العربية","Selesaikan 10 tantangan Bahasa Arab.","أكمل 10 تحديات في اللغة العربية."),
("artifact_collector","Artifact Collector","جامع القطع","Kumpulkan 10 item koleksi.","اجمع 10 عناصر."),
("desert_explorer","Desert Explorer","مستكشف الصحراء","Selesaikan World 1.","أكمل العالم الأول."),
("historical_explorer","Historical Explorer","مستكشف التاريخ","Selesaikan tiga dunia.","أكمل ثلاثة عوالم."),
("time_master","Time Master","سيد الزمن","Selesaikan seluruh tujuh dunia.","أكمل العوالم السبعة.")]
W('achievements.json',[dict(id=f"achievement_{k}",name={"id":ni,"ar":na},desc={"id":di,"ar":da},assetId=f"badge_{k}") for k,ni,na,di,da in ACH])
W('xp-config.json',dict(xpPerLevel=250,xp=dict(object=10,card=15,npcTalk=20,arabicChallenge=25,mission=50,finalChallenge=100),finalPassRatio=0.7,
   explorerTitles=[dict(minLevel=1,id="Penjelajah Muda",ar="مُسْتَكْشِفٌ نَاشِئٌ"),dict(minLevel=3,id="Pencari Pengetahuan",ar="بَاحِثٌ عَنِ المَعْرِفَةِ"),dict(minLevel=6,id="Penjaga Waktu",ar="حَارِسُ الزَّمَنِ"),dict(minLevel=10,id="Master Waktu",ar="سَيِّدُ الزَّمَنِ")]))

# ---------- Asset manifest ----------
A=[]
PDFP={}
def add(id,name,cat,path,ratio,tr,status,pdf=None,world=None,proc=None,**kw):
    if path.endswith('.png') and cat!='ui': path=path[:-4]+'.webp'   # semua gambar game memakai WebP (alpha didukung)
    d=dict(id=id,name=name,category=cat,worldId=world,filePath=path,fallbackPath=f"/assets/placeholders/{cat}.svg",pdfReferencePage=pdf,aspectRatio=ratio,transparentBackground=tr,processing=proc,status=status); d.update(kw); A.append(d)
add("bg_home","Home background (tanpa logo/tombol)","background","/assets/backgrounds/home.webp","16:9",False,"needs_clean_background",53,proc="PDF hlm 53 memuat logo+tombol menyatu; ekspor versi bersih")
add("bg_hub","Time Machine Hub (tanpa UI)","background","/assets/backgrounds/hub.webp","16:9",False,"needs_clean_background",55,proc="Hapus ikon sidebar & teks")
add("bg_setup","Player Setup background (tanpa UI)","background","/assets/backgrounds/setup.webp","16:9",False,"needs_clean_background",54,proc="Hapus panel/avatar/tombol")
add("bg_journal","Collection & Journal background","background","/assets/backgrounds/journal.webp","16:9",False,"needs_clean_background",57,proc="Buku kosong tanpa isi")
add("bg_passport","Time Traveler Passport (kosong)","background","/assets/backgrounds/passport.webp","16:9",False,"needs_clean_background",59,proc="Paspor kosong tanpa data")
add("map_master","Master World Map (menu & logo dihapus)","map","/assets/maps/master-map.webp","1390:818",False,"needs_clean_background",3,proc="Dipotong dari Peta_Mesin_Waktu_Arab_yang_Hangat.png; label dunia (Inggris) masih menyatu pada gambar",labelsBaked=True)
add("logo_game","Logo The Arabic Time Machine","branding","/assets/branding/logo.png","2:1",True,"needs_cropping",1,proc="Potong logo dari hlm 1")
PDFENV={("world_01","market"):6,("world_01","settlement"):7,("world_01","camp"):8,("world_01","trade"):9,("world_01","craft"):10,
("world_02","makkah"):13,("world_02","bani_saad"):14,("world_02","grazing"):15,("world_02","trade_sham"):16,("world_02","kaaba"):17,
("world_03","mountain"):19,("world_03","path"):21,("world_03","archive"):22,
("world_04","streets"):23,("world_04","settlement"):25,("world_04","courtyard"):26,("world_04","market"):27,
("world_05","desert"):29,("world_05","coast"):30,("world_05","habasyah"):31,("world_05","boycott"):32,("world_05","thaif"):33,("world_05","isra"):34,
("world_06","hijrah"):36,("world_06","thawr"):37,("world_06","quba"):38,("world_06","yatsrib"):39,("world_06","dates"):40,("world_06","well"):41,
("world_07","market"):42,("world_07","mosque"):43,("world_07","center"):44,("world_07","settlement"):45,("world_07","learning"):46,("world_07","archive"):47}
for a in areas:
    wn=int(a['worldId'][-2:])
    add(a['envAsset'],f"{a['name']['en']} (World {wn})","environment",f"/assets/environments/world-{pad(wn)}/{a['key'].replace('_','-')}.webp","16:9",False,"pending_original_file",PDFENV[(a['worldId'],a['key'])],a['worldId'],"Ekspor tanpa bingkai kertas/judul bila menyatu",areaId=a['id'])
for w in worlds:
    wn=w['order']
    if w['mapAsset']: add(w['mapAsset'],f"World {wn} overview map","map",f"/assets/maps/world-{pad(wn)}-overview.webp","16:9",False,"needs_clean_background",{1:5,2:11,5:28,6:35}[wn],w['id'],"Opsional; label jadi komponen")
    add(w['stampAsset'],f"Travel Stamp World {wn}","stamps",f"/assets/achievements/stamp-world-{pad(wn)}.png","1:1",True,"needs_cropping",58,w['id'],"Potong dari hlm 58 (stempel)")
for p in players:
    c=p['code']
    for v,r in (("portrait","3:4"),("front","1:2"),("side","1:2")):
        add(f"player_{c}_{v}",f"{p['nickname']} {v}","player",f"/assets/characters/players/{c}-{v}.png",r,True,"needs_cropping",48,None,"Potong dari character sheet, transparan")
for n in npcs:
    for v,r in (("portrait","3:4"),("sprite","1:2")):
        add(f"{n['id']}_{n['slug']}_{v}",f"{n['name']['id']} ({n['id']}) {v}","npc",f"/assets/characters/npc/{n['id'].replace('_','-')}-{n['slug'].replace('_','-')}-{v}.png",r,True,"needs_cropping",49 if int(n['id'][-2:])<=11 else 50,None,"Potong dari sheet, transparan")
for key,(slug,folder,oid,oar) in {k:(v[0],v[1],v[2],v[3]) for k,v in OBJ.items()}.items():
    pass
ALLOBJ={"pottery":"daily-life","basket":"daily-life","dates-wheat":"daily-life","cloth-carpet":"daily-life","trade-scale":"daily-life","craft-tools":"daily-life","water-bag":"daily-life","lantern":"daily-life",
"scroll":"historical-knowledge","genealogy":"historical-knowledge","travel-map":"historical-knowledge","figure-card":"historical-knowledge","trade-notes":"historical-knowledge","agreement-notes":"historical-knowledge","chronology-card":"historical-knowledge","vocab-card":"historical-knowledge",
"travel-bag":"exploration","staff":"exploration","food-supplies":"exploration","camel":"exploration","sheep":"exploration","wooden-boat":"exploration","well":"exploration","travel-gear":"exploration",
"time-key":"collectibles","reward-coin":"collectibles","star":"collectibles","travel-stamp":"collectibles","treasure-chest":"collectibles","achievement-badge":"collectibles","passport":"collectibles","knowledge-badge":"collectibles"}
for slug,folder in ALLOBJ.items():
    add("obj_"+slug.replace('-','_'),slug.replace('-',' ').title(),"object",f"/assets/objects/{folder}/{slug}.png","1:1",True,"needs_cropping",51,None,"Potong dari asset sheet (hlm 51), transparan")
for a in json.load(open(os.path.join(OUT,'achievements.json'))):
    add(a['assetId'],a['name']['id']+" badge","achievements",f"/assets/achievements/{a['assetId'].replace('_','-')}.png","1:1",True,"pending_original_file",51,None,"Dibuat/ambil dari badge asset sheet")
for k,nm,pg in (("ui_panel","Panel kertas/parchment","60"),("ui_button_primary","Tombol utama","60"),("ui_dialog_frame","Frame dialog","60"),("ui_passport_frame","Frame paspor kosong","59")):
    add(k,nm,"ui",f"/assets/ui/{k.replace('_','-')}.png","free",True,"pending_original_file",int(pg),None,"OPSIONAL: UI default memakai CSS; ganti bila ingin tampilan sama persis dengan PDF")
add("ui_hourglass","Ikon jam pasir","ui","/assets/ui/hourglass.png","1:1",True,"pending_original_file",2,None,"Opsional")
W('asset-manifest.json',dict(version="0.1",note="Semua status awal BUKAN ready. Ubah status ke ready/integrated/tested saat file asli diletakkan. Halaman PDF = THE_ARABIC_TIME_MACHINE.pdf.",assets=A))

# ---------- Upload checklist ----------
L=["# Asset Upload Checklist","","Letakkan file persis di folder & nama di bawah (di dalam `public/`). Format: WebP untuk latar besar, PNG transparan untuk karakter/objek. Halaman = PDF `THE_ARABIC_TIME_MACHINE.pdf` yang benar-benar diperiksa.","","| Asset ID | Hlm PDF | Nama file | Folder tujuan | Format | Pemrosesan | Status |","|---|---|---|---|---|---|---|"]
for a in A:
    p=a['filePath']; folder,fn=os.path.split(p)
    L.append(f"| `{a['id']}` | {a['pdfReferencePage'] or '-'} | `{fn}` | `public{folder}/` | {'WebP transparan' if a['transparentBackground'] else 'WebP'} | {a['processing'] or '-'} | {a['status']} |")
L+=["",f"Total aset: {len(A)}. Audio: lihat `docs/audio-upload-checklist.md`."]
os.makedirs(os.path.join(ROOT,'docs'),exist_ok=True)
open(os.path.join(ROOT,'docs','asset-upload-checklist.md'),'w').write("\n".join(L)+"\n")
print("worlds",len(worlds),"areas",len(areas),"missions",len(missions),"cards",sum(len(h['cards']) for h in hist),"vocab",len(vocab),"challenges",len(challenges),"assets",len(A))
