/* 비버 파닉스 학습 내용
   단어 표기: 글자조각을 띄어 쓰고, 기본 소리와 다르면 "글자:소리"로 적는다. "e:-"는 소리 나지 않는 글자.
   앱과 소리 파일, 검수 스크립트가 모두 이 파일 하나를 읽는다. */
const SOUND_OF = {
  a:'a',e:'e',i:'i',o:'o',u:'u',b:'b',c:'k',d:'d',f:'f',g:'g',h:'h',j:'j',k:'k',l:'l',m:'m',n:'n',p:'p',r:'r',s:'s',t:'t',v:'v',w:'w',x:'ks',y:'y',z:'z',
  ck:'k',ll:'l',ss:'s',ff:'f',zz:'z',bb:'b',pp:'p',nn:'n',qu:'kw',sh:'sh',ch:'ch',th:'th',wh:'w',ng:'ng',nk:'ngk',
  ai:'ay',ay:'ay',ee:'ee',ea:'ee',oa:'oa',ow:'oa',igh:'igh',ie:'igh',oo:'oo',ew:'oo',ue:'oo',
  ar:'ar',or:'or',ore:'or',er:'er',ir:'er',ur:'er',ou:'ow',oi:'oy',oy:'oy',au:'aw',aw:'aw',
  kn:'n',wr:'r',mb:'m',ph:'f',gh:'f',tch:'ch',dge:'j',tion:'shun',ture:'cher',le:'ul'
};
/* 소리 카드: 소리 id → [기준 단어, 입 모양 도움말] */
const SOUNDS = {
  a:['ant','입을 옆으로 넓게 벌리고 턱을 내려요. 우리말 "애"보다 입이 더 커요.'],
  e:['egg','입을 살짝만 벌리고 짧게 "에" 해요.'],
  i:['in','힘을 빼고 짧게, "이"와 "에" 사이 소리예요.'],
  o:['ox','입을 크게 벌리고 "아"에 가깝게 내요. 우리말 "오"가 아니에요.'],
  u:['up','힘을 빼고 짧게 "어" 해요.'],
  b:['bed','입술을 붙였다가 떼면서 목을 울려요. "브"처럼 "으"를 길게 붙이지 않아요.'],
  d:['dog','혀끝을 윗니 뒤에 붙였다 떼며 목을 울려요.'],
  f:['fan','윗니를 아랫입술에 대고 바람만 내보내요. 우리말 "ㅍ"과 달라요.'],
  g:['got','혀 뒤쪽을 올렸다 떼며 목을 울려요.'],
  h:['hat','입을 벌리고 따뜻한 입김을 불어요.'],
  j:['jam','입술을 둥글게 내밀고 목을 울리며 "쥐"처럼 짧게 내요.'],
  k:['cat','혀 뒤쪽을 올렸다 떼며 바람만 터뜨려요. 목은 울리지 않아요.'],
  l:['leg','혀끝을 윗니 뒤에 붙인 채로 목을 울려요.'],
  m:['mat','입술을 다물고 콧노래처럼 "음" 해요.'],
  n:['nap','혀끝을 윗니 뒤에 대고 코로 소리를 내요.'],
  p:['pan','입술을 붙였다가 떼며 바람만 톡 터뜨려요.'],
  r:['run','혀끝을 어디에도 대지 않고 뒤로 살짝 말아요.'],
  s:['sat','이를 다물고 바람을 "스" 하고 길게 내보내요.'],
  t:['tap','혀끝을 윗니 뒤에 붙였다 떼며 바람만 톡 터뜨려요.'],
  v:['van','f와 같은 입 모양으로 목을 울려요. 우리말 "ㅂ"과 달라요.'],
  w:['wet','입술을 동그랗게 모았다가 풀어요.'],
  y:['yes','"이"에서 시작해 다음 소리로 재빨리 넘어가요.'],
  z:['zip','s와 같은 입 모양으로 목을 울려요. 벌이 나는 소리예요.'],
  ks:['box','k와 s를 이어서 빠르게 내요.'],
  kw:['quick','k 다음에 바로 입술을 동그랗게 모아요. q는 늘 u와 함께 다녀요.'],
  sh:['ship','입술을 내밀고 "쉬" 하고 바람을 내요. 조용히 하라는 소리예요.'],
  ch:['chin','입술을 내밀고 "취" 하고 짧게 터뜨려요.'],
  th:['thin','혀끝을 이 사이에 살짝 내밀고 바람만 내보내요.'],
  dh:['this','혀끝을 이 사이에 살짝 내밀고 목을 울려요.'],
  ng:['ring','"앙"의 받침 소리처럼 코로 울려요. 끝에 g를 따로 붙이지 않아요.'],
  ngk:['pink','ng 소리 뒤에 k를 짧게 붙여요.'],
  ay:['cake','"에이"를 하나로 이어서 내요. 글자 a의 이름과 같아요.'],
  ee:['tree','입을 옆으로 당겨 "이" 하고 길게 내요. 글자 e의 이름과 같아요.'],
  igh:['bike','"아이"를 하나로 이어서 내요. 글자 i의 이름과 같아요.'],
  oa:['home','"오우"를 하나로 이어서 내요. 글자 o의 이름과 같아요.'],
  yoo:['cute','"유"를 길게 내요. 글자 u의 이름과 같아요.'],
  oo:['moon','입술을 동그랗게 내밀고 "우" 하고 길게 내요.'],
  uu:['book','입술 힘을 빼고 짧게 "우" 해요.'],
  ar:['car','"아"를 길게 내다가 혀를 뒤로 말아요.'],
  or:['corn','"오"를 내다가 혀를 뒤로 말아요.'],
  er:['bird','입을 조금만 벌리고 혀를 뒤로 말며 "얼" 해요.'],
  ow:['cow','"아우"를 하나로 이어서 내요.'],
  oy:['coin','"오이"를 하나로 이어서 내요.'],
  aw:['saw','턱을 내리고 입술을 살짝 둥글게 "어" 해요.'],
  shun:['station','"션"처럼 짧게 내요.'],
  cher:['picture','"춰ㄹ"처럼 짧게 내고 혀를 말아요.'],
  ul:['apple','"을"처럼 짧게 내요. 마지막 e는 소리가 없어요.'],
  uh:['','아주 약하게 "어" 해요.']
};
const STAGES = [
 {id:1,name:'글자 소리',sub:'글자마다 소리를 알고 짧은 단어 읽기',lessons:[
  {t:'s a t p i n',g:['s','a','t','p','i','n'],w:['s a t|앉았다','p a n|프라이팬','t a p|톡톡 두드리다','p i n|핀','s i t|앉다','n a p|낮잠','t i n|깡통','p i t|구덩이'],s:['Pat sat.|팻이 앉았다.','I sit in a tin.|나는 깡통 안에 앉는다.']},
  {t:'m d g o',g:['m','d','g','o'],w:['m a t|매트','d o g|개','m a p|지도','d i g|땅을 파다','m o p|대걸레','p o t|냄비','m a d|화난','g o t|얻었다'],s:['A dog sat on a mat.|개가 매트에 앉았다.','I got a map.|나는 지도를 얻었다.']},
  {t:'c k ck e',g:['c','k','ck','e'],w:['c a t|고양이','k i d|아이','s o ck|양말','n e ck|목','p e n|펜','t e n|열, 10','k i ck|발로 차다','p a ck|짐을 싸다'],s:['The cat is on my neck.|고양이가 내 목 위에 있다.','Pack ten pens.|펜 열 자루를 싸라.']},
  {t:'u r h b',g:['u','r','h','b'],w:['s u n|해','r u n|달리다','h a t|모자','b u g|벌레','r e d|빨간','h e n|암탉','c u p|컵','b e d|침대'],s:['The hen is in the sun.|암탉이 햇볕 속에 있다.','A red bug is on my hat.|빨간 벌레가 내 모자 위에 있다.']},
  {t:'f l ll ss',g:['f','l','ll','ss'],w:['f a n|선풍기, 부채','l e g|다리','b e ll|종','h i ll|언덕','k i ss|뽀뽀하다','f i ll|가득 채우다','m e ss|엉망진창','l i p|입술'],s:['Run up the hill.|언덕 위로 달려라.','Fill the red cup.|빨간 컵을 채워라.']},
  {t:'j v w x y z qu',g:['j','v','w','x','y','z','qu'],w:['j a m|잼','v a n|승합차','w e t|젖은','b o x|상자','y e s|네','z i p|지퍼를 잠그다','qu i ck|빠른','s i x|여섯, 6'],s:['Six cats sat in a box.|고양이 여섯 마리가 상자 안에 앉았다.','The van is wet.|승합차가 젖었다.']}
 ]},
 {id:2,name:'두 글자 한 소리',sub:'sh, ch, th와 이어지는 자음',lessons:[
  {t:'sh ch',g:['sh','ch'],w:['sh i p|배','f i sh|물고기','sh o p|가게','ch i n|턱','ch i p|감자칩','m u ch|많은','r i ch|부유한','sh e ll|조개껍데기'],s:['The fish is in the shell.|물고기가 조개껍데기 안에 있다.','I got chips at the shop.|나는 가게에서 감자칩을 샀다.']},
  {t:'th wh',g:['th','th:dh','wh'],w:['th i n|얇은','m a th|수학','b a th|목욕','th:dh i s|이것','th:dh a t|저것','th:dh e n|그다음에','wh e n|언제','wh i p|휘젓다, 채찍'],s:['This is a thin cat.|이것은 마른 고양이다.','When is the math quiz?|수학 퀴즈는 언제야?']},
  {t:'ng nk',g:['ng','nk'],w:['r i ng|반지','s o ng|노래','k i ng|왕','l o ng|긴','p i nk|분홍색','b a nk|은행','s i ng|노래하다','s i nk|싱크대'],s:['The king sang a long song.|왕이 긴 노래를 불렀다.','A pink ring is in the sink.|분홍 반지가 싱크대 안에 있다.']},
  {t:'fl cl fr dr',g:['f+l','c+l','f+r','d+r'],w:['f l a g|깃발','c l a p|손뼉 치다','b l a ck|검은','f r o g|개구리','d r u m|북','g r a ss|풀, 잔디','p l u g|플러그','c r a b|게'],s:['The black frog is on the grass.|검은 개구리가 잔디 위에 있다.','Clap and hit the drum.|손뼉 치고 북을 쳐라.']},
  {t:'st sn sw sk',g:['s+t','s+n','s+w','s+k'],w:['s t o p|멈추다','s p i n|빙글 돌다','s w i m|수영하다','s n a ck|간식','s k i p|건너뛰다','s m e ll|냄새 맡다','s t e p|걸음, 계단','s l e d|썰매'],s:['Stop and smell the snack.|멈춰서 간식 냄새를 맡아 봐.','I skip and swim in the sun.|나는 햇볕 속에서 깡충 뛰고 수영한다.']},
  {t:'nd st mp lk',g:['n+d','s+t','m+p','l+k'],w:['h a n d|손','n e s t|둥지','m i l k|우유','j u m p|뛰어오르다','d e s k|책상','t e n t|텐트','l a m p|램프, 등','g i f t|선물'],s:['The milk is on the desk.|우유가 책상 위에 있다.','Jump in the tent.|텐트 안으로 뛰어들어.']}
 ]},
 {id:3,name:'마법의 e',sub:'끝에 e가 붙으면 모음이 자기 이름을 말해요',lessons:[
  {t:'a_e',g:['a_e:ay'],w:['c a:ay k e:-|케이크','n a:ay m e:-|이름','g a:ay m e:-|게임','l a:ay k e:-|호수','g a:ay t e:-|대문','w a:ay v e:-|파도, 손을 흔들다','s a:ay m e:-|같은','p l a:ay n e:-|비행기'],s:['Wave at the plane.|비행기에 손을 흔들어.','The cake is at the gate.|케이크가 대문 앞에 있다.']},
  {t:'i_e',g:['i_e:igh'],w:['b i:igh k e:-|자전거','t i:igh m e:-|시간','f i:igh v e:-|다섯, 5','l i:igh n e:-|선, 줄','k i:igh t e:-|연','r i:igh d e:-|타다','n i:igh n e:-|아홉, 9','s m i:igh l e:-|미소 짓다'],s:['It is time to ride a bike.|자전거 탈 시간이다.','Five kids smile in a line.|아이 다섯이 한 줄로 서서 웃는다.']},
  {t:'o_e',g:['o_e:oa'],w:['h o:oa m e:-|집','n o:oa s:z e:-|코','b o:oa n e:-|뼈','r o:oa p e:-|밧줄','n o:oa t e:-|메모','h o:oa l e:-|구멍','j o:oa k e:-|농담','s t o:oa n e:-|돌'],s:['The dog hid a bone at home.|개가 집에 뼈를 숨겼다.','The stone fell in the hole.|돌이 구멍에 떨어졌다.']},
  {t:'u_e',g:['u_e:yoo','u_e:oo'],w:['c u:yoo b e:-|정육면체','c u:yoo t e:-|귀여운','m u:yoo l e:-|노새','t u:oo b e:-|튜브, 관','r u:oo l e:-|규칙','f l u:oo t e:-|플루트','r u:oo d e:-|무례한','t u:oo n e:-|곡조'],s:['The mule is cute.|그 노새는 귀엽다.','I hum a cute tune.|나는 귀여운 곡조를 흥얼거린다.']},
  {t:'짧은 소리와 긴 소리',g:['a','a_e:ay','i','i_e:igh','o','o_e:oa'],w:['c a p|챙 모자','c a:ay p e:-|망토','k i t|도구 세트','p i:igh n e:-|소나무','h o p|깡충 뛰다','h o:oa p e:-|희망','c u b|새끼 곰','t a:ay p e:-|테이프'],s:['The cub has a cap and a cape.|새끼 곰은 모자와 망토가 있다.','I hope the tape is in the kit.|테이프가 도구 세트에 있으면 좋겠다.']},
  {t:'부드러운 c g',g:['c:s','g:j'],w:['f a:ay c:s e:-|얼굴','i:igh c:s e:-|얼음','r a:ay c:s e:-|경주','r i:igh c:s e:-|쌀, 밥','p a:ay g:j e:-|쪽, 페이지','c a:ay g:j e:-|새장, 우리','h u:yoo g:j e:-|거대한','s t a:ay g:j e:-|무대'],s:['The mice race on the ice.|생쥐들이 얼음 위에서 경주한다.','A huge cage is on the stage.|거대한 우리가 무대 위에 있다.']}
 ]},
 {id:4,name:'모음 짝꿍',sub:'모음 두 개가 만나 한 소리',lessons:[
  {t:'ai ay',g:['ai','ay'],w:['r ai n|비','t r ai n|기차','m ai l|우편','w ai t|기다리다','d ay|날, 낮','p l ay|놀다','s ay|말하다','g r ay|회색'],s:['We wait for the train in the rain.|우리는 빗속에서 기차를 기다린다.','Play with me all day.|하루 종일 나랑 놀자.']},
  {t:'ee ea',g:['ee','ea'],w:['t r ee|나무','g r ee n|초록색','s l ee p|자다','f ee t|두 발','t ea m|팀','ea t|먹다','c l ea n|깨끗한','l ea f|나뭇잎'],s:['A green leaf fell on my feet.|초록 잎이 내 발에 떨어졌다.','The team can eat and sleep.|그 팀은 먹고 잘 수 있다.']},
  {t:'oa ow',g:['oa','ow'],w:['b oa t|배, 보트','c oa t|외투','s oa p|비누','t oa s t|토스트','s n ow|눈','s l ow|느린','g r ow|자라다','sh ow|보여 주다'],s:['Show me the snow on the boat.|배 위의 눈을 보여 줘.','I eat toast in my coat.|나는 외투를 입고 토스트를 먹는다.']},
  {t:'igh ie y',g:['igh','ie','y:igh'],w:['l igh t|빛, 전등','n igh t|밤','b r igh t|밝은','f igh t|싸우다','p ie|파이','t ie|묶다, 넥타이','f l y:igh|날다','s k y:igh|하늘'],s:['The light is bright at night.|그 빛은 밤에 밝다.','I try to fly in the sky.|나는 하늘을 날아 보려 한다.']},
  {t:'oo 두 소리',g:['oo','oo:uu'],w:['m oo n|달','f oo d|음식','z oo|동물원','r oo m|방','b oo:uu k|책','l oo:uu k|보다','f oo:uu t|한쪽 발','c oo:uu k|요리하다'],s:['Look at the moon from my room.|내 방에서 달을 봐.','Cook food for the zoo.|동물원에 줄 음식을 요리해.']},
  {t:'ew ue',g:['ew','ue'],w:['ch ew|씹다','g r ew|자랐다','s t ew|스튜','c r ew|선원들, 팀','b l ue|파란색','g l ue|풀','t r ue|진짜인','c l ue|단서'],s:['The blue glue is a clue.|파란 풀이 단서다.','The crew can chew the stew.|선원들은 스튜를 씹을 수 있다.']}
 ]},
 {id:5,name:'r과 새 모음',sub:'ar, or, er 그리고 ou, oi, aw',lessons:[
  {t:'ar',g:['ar'],w:['c ar|자동차','s t ar|별','p ar k|공원','f ar m|농장','d ar k|어두운','ar m|팔','c ar d|카드','h ar d|단단한, 어려운'],s:['The car is in the dark park.|자동차가 어두운 공원에 있다.','I see a star on the card.|카드에 별이 보인다.']},
  {t:'or ore',g:['or','ore'],w:['f or k|포크','c or n|옥수수','s t or m|폭풍','sh or t|짧은, 키가 작은','s p or t|운동 경기','s t ore|가게, 상점','m ore|더 많은','s c ore|점수'],s:['Get more corn at the store.|가게에서 옥수수를 더 사 와.','The storm was short.|폭풍은 짧았다.']},
  {t:'er ir ur',g:['er','ir','ur'],w:['h er|그녀의','f er n|고사리','b ir d|새','g ir l|여자아이','sh ir t|셔츠','t ur n|돌다','b ur n|타다, 태우다','h ur t|다치다'],s:['The bird hurt her leg.|그 새는 다리를 다쳤다.','The girl can turn and run.|여자아이는 돌아서 달릴 수 있다.']},
  {t:'ou ow',g:['ou','ow:ow'],w:['c l ou d|구름','m ou th|입','l ou d|시끄러운','ou t|밖으로','c ow:ow|소','d ow:ow n|아래로','t ow:ow n|마을','b r ow:ow n|갈색'],s:['The brown cow is out in town.|갈색 소가 마을에 나와 있다.','A loud cow has a big mouth.|시끄러운 소는 입이 크다.']},
  {t:'oi oy',g:['oi','oy'],w:['oi l|기름','c oi n|동전','b oi l|끓이다','p oi n t|가리키다','j oi n|함께하다','b oy|남자아이','t oy|장난감','j oy|기쁨'],s:['The boy got a coin and a toy.|남자아이가 동전과 장난감을 얻었다.','Point at the hot oil.|뜨거운 기름을 가리켜 봐.']},
  {t:'aw au',g:['aw','au'],w:['s aw|톱, 보았다','p aw|동물의 발','d r aw|그리다','c l aw|발톱','s t r aw|빨대, 짚','y aw n|하품하다','h au l|끌어당기다','l au n ch|발사하다'],s:['Draw a claw on the paw.|동물 발에 발톱을 그려.','I saw the launch at dawn.|나는 새벽에 발사를 보았다.']}
 ]},
 {id:6,name:'숨은 글자와 긴 단어',sub:'소리 없는 글자, 두 덩어리 단어',lessons:[
  {t:'kn wr mb',g:['kn','wr','mb'],w:['kn ee|무릎','kn i:igh f e:-|칼','kn o ck|똑똑 두드리다','wr a p|포장하다','wr o ng|틀린','wr i:igh t e:-|쓰다','l a mb|새끼 양','th u mb|엄지손가락'],s:['Knock and wait.|문을 두드리고 기다려.','The lamb hurt its knee.|새끼 양이 무릎을 다쳤다.']},
  {t:'ph tch dge',g:['ph','tch','dge'],w:['ph o:oa n e:-|전화기','g r a ph|그래프','c a tch|잡다','m a tch|성냥, 짝을 맞추다','p i tch|던지다','b r i dge|다리(건너는)','b a dge|배지','j u dge|심판, 판사'],s:['Catch the phone on the bridge.|다리 위에서 전화기를 잡아.','Match the badge to the graph.|배지를 그래프에 맞춰 봐.']},
  {t:'끝소리 y',g:['y:ee'],w:['h a pp y:ee|행복한','f u nn y:ee|웃기는','s u nn y:ee|햇살 좋은','p u pp y:ee|강아지','c a n d y:ee|사탕','w i n d y:ee|바람 부는','m e ss y:ee|지저분한','l u ck y:ee|운 좋은'],s:['The funny puppy is happy.|웃기는 강아지는 행복하다.','It is sunny and windy.|햇살이 좋고 바람이 분다.']},
  {t:'두 덩어리 단어',g:['a','e','i','u'],w:['s u n s e t|해넘이','p i c n i c|소풍','n a p k i n|냅킨','i n s e c t|곤충','m a g n e t|자석','h e l m e t|헬멧','b a s k e t|바구니','r a bb i t|토끼'],s:['An insect is in the picnic basket.|곤충이 소풍 바구니 안에 있다.','The rabbit has a red helmet.|토끼는 빨간 헬멧이 있다.']},
  {t:'합쳐진 단어',g:['ai','ow','ea','ar'],w:['r ai n b ow|무지개','s u n sh i:igh n e:-|햇빛','b e d r oo m|침실','c u p c a:ay k e:-|컵케이크','r ai n c oa t|비옷','p o p c or n|팝콘','s t ar f i sh|불가사리','s ea f oo d|해산물'],s:['A rainbow is in the sunshine.|햇빛 속에 무지개가 있다.','I eat popcorn in my bedroom.|나는 침실에서 팝콘을 먹는다.']},
  {t:'tion ture le',g:['tion','ture','le'],w:['s t a:ay tion|역','a c tion|행동','p i c ture|그림, 사진','n a:ay ture|자연','c a p ture|붙잡다','a pp le|사과','l i tt:t le|작은','p u zz le|퍼즐'],s:['The little apple is in the picture.|작은 사과가 그림 속에 있다.','The action is at the station.|그 일은 역에서 벌어진다.']}
 ]}
];
if (typeof module !== 'undefined') module.exports = { SOUND_OF, SOUNDS, STAGES };
