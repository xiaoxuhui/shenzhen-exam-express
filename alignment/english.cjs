'use strict'
const {L,s,m,o,f,v}=require('../expansion/kit.cjs')
const clips=require('./english-audio.json')
const A='听说与自主学习',B='整篇填空',C='深读与匹配',D='语言与创作'
const withAudio=(n,q)=>[...q,clips[n-1]]
const cloze='For years, our street had a tiny cinema. Then it closed. I could watch films at home, but I still (1) the sound of a hundred people laughing together. So I asked to show a film in our yard. My neighbours agreed, but its white wall was too (2) for a clear picture. We washed it twice. On the big night, the wind blew away our paper tickets. Instead of (3) the show, we let everyone in for free. At the first joke, I kept my eyes on the (4), not the screen. A hundred smiling faces told me I had got my cinema (5).\n'
const book='Six years ago, a bus was turned into a library. Since then it (1) ___ (visit) our town every month. Yesterday, I was its (2) ___ (twenty) visitor of the day. I chose a book about a boy (3) ___ keeps bees. As I left, I (4) ___ (give) a bag of seeds by the driver. She asked me (5) ___ (grow) some flowers for the bees.\n'
const court='My friend and I wanted to know (1) ___ our school court got so hot. We took two (2) ___ (reading) at noon, one in the sun and one in the shade. The first was six degrees (3) ___ (high) than the second. A week later we shared our results (4) ___ the school. To our (5) ___ (surprise), another class had already started a similar project.\n'
const story='When her grandmother moved to a flat in Shenzhen, Jo gave her a pot of soil. “A garden,” she announced. Grandma looked at the brown surface. “A little early to call it that,” she said. For three weeks Jo visited every evening. Nothing came up, but Grandma showed her how to make noodles, fix a zip and play chess. One morning a tiny green leaf appeared. Jo ran over after school. “Finally!” she cried. Grandma smiled. “My garden started growing three weeks ago.” She took out the chessboard and set it between them.\n'
const science='Can a busy road be quiet? On a map made by a class, one side of a road looked much quieter than the other. The pupils had measured sound there on a Sunday, while the other side was tested on a Monday. To check the result, they returned with two identical meters and tested both sides at the same time. They repeated this each morning for a week. The gap almost disappeared. They kept the first map, but put a question mark beside it.\n'
const view='Should every pupil have the same reading target? Counting books is easy, and I like watching my number rise. Yet last month I put down a long novel I loved to finish three short books before Friday. A friend read just one play, then directed a scene from it. Who learnt more? Our school should keep the reading record, but add a space for something a number cannot show: a question, a new idea or a scene we want to perform.\n'
const menu='A. Record local stories in a studio on weekends. No editing.\nB. Edit other people’s recordings at home. Training videos provided.\nC. Make paper birds in person on Saturday. Tools supplied.\nD. Interview shopkeepers in their own shops on weekdays.\nE. Draw maps of old shops at home. Send us the pictures online.\nF. Join a live online class on Sunday and learn to fold paper birds.\n'
const match=(p,a,why)=>f(menu+p+' 填对应字母。',a,why)
const insert='A. This made it hard for shorter visitors to see.\nB. But how could we find out?\nC. That left us with one final job.\nD. Some suggested moving the photos down.\nE. The number rose to forty the next day.\nF. We put the photos up high on the wall.\n'
const gap=(p,a,why)=>f(insert+p+' 选最适合空格的一句，填字母。',a,why)
module.exports=[
L(A,'听后复述与追问','意群朗读|时间换算|原因排除|复述顺序|主动提问','先听后说，最后再看原文。复述抓住人物、任务、转折和结果，提问时先判断要问的是时间、时长还是是否需要做某事。',
 withAudio(1,m('听完再展开原文模仿朗读。Which TWO points should you include when describing the class project?','The pupils named the trees.','They plan to check how much the trees have grown.','They compared the heights of buildings.','They planted a tree each in April.','学生绘图、命名、拍照，明春再看生长。试按语义停顿，如 Next spring / we will walk the same route。')),
 withAudio(2,f('听留言，先完整说出答句。When should Lily arrive? 用十二小时制，按 h:mm 填数字和英文冒号，不写时段。',['5:50','05:50'],'观众六点半开场，检票提前四十分钟。口答可说 She should arrive at five fifty.')),
 withAudio(3,s('听完先口答。Why did the group wait until Friday?','They needed someone to open the garden.','They had to wait for dry weather.','They ran out of paint on Tuesday.','The paint arrived later than planned.','天气合适，油漆也到了。关键是直到周五才有人能开门。')),
 withAudio(4,o('听 Lucy 的经历，可记关键词。先用第三人称复述，再按事情发生的先后排序。',['The group picked a story.','Lucy found that the pictures were already being drawn.','A child commented on her recording.','Lucy changed her voice.','The group shared the new version.'],'可从 Last month Lucy joined a group that makes books for children. 开始。说明画图已有人负责，孩子的评价促使她重录，最后新版上线。')),
 withAudio(5,m('听 Sam 的请求。先向农场主口头提两个问题，再选出两句能补齐所需信息的问句。','How long will the lesson last?','Do we need to bring our own lunch?','How long will it take us to get there?','Will you teach us to plant rice?','需要问课长和午餐安排。路程用时是另一件事，学习内容已知。'))
),
L(A,'把意思读出来','词尾发音|单词重音|句子重音|意群边界|澄清语气','朗读先划出完整意思，再重读新信息或对比项。同一单词的重音可能随词性变化。读完检查对方是否明白。',
 s('朗读四个过去式，哪个词尾 -ed 自成一个音节？','needed','laughed','played','washed','need 以 /d/ 结尾，-ed 读 /ɪd/。laughed 和 washed 的词尾都读 /t/，played 的词尾读 /d/。'),
 m('按常见标准英式发音，以下大写部分表示重音。哪两处正确？','a new REcord','reCORD a song','a new reCORD','REcord a song','名词 record 重音在前，动词 record 重音在后。把两个短语连起来读。'),
 s('你说 Mia sent the file on Friday. 对方误听成 Monday。重说原句，哪个词最应突出以纠正误解？','Friday','Mia','sent','file','双方已确认人、物和行为，日期是需要纠正的信息。'),
 s('朗读时恰好停顿一次，哪种划分能把句首时间状语完整读出，又不拆短语？','After the last train left / we walked home.','After the last / train left we walked home.','After / the last train left we walked home.','After the last train left we / walked home.','After 引出的完整时间从句说明背景，后面是主句。'),
 o('先说出自己听到的报价，向对方核实。将电话中从询问到纠正、复核、确认的四句话排序。',['Did you say fifteen pounds?','No, fifty. Five zero.','So it costs fifty pounds, right?','Exactly.'],'口头读一遍，注意 fifteen 的尾音与 fifty 的区别。重读有差异的数字，再确认听懂。')
),
L(A,'把失误变成学习计划','词典义项|笔记缩写|协同核实|学习调整|表达补救','记录错误发生在哪里，换一个办法，再用同类型的新任务验证。遇到生词要结合搭配和词性，表达卡住可以绕开陌生词。',
 s('词典列出四种释义。The library runs a free writing course. 应查 run 的哪一项？','to organise an activity','to move quickly on foot','to flow in a direction','to be in operation, as a machine','runs 的宾语是课程，意为开设、组织。机器运转的义项在这里不合适。'),
 s('听讲记录为 “Tue → Thu, 14:00 unchanged, B NOT D”。已知箭头表示改期，字母表示教室。转告同学哪句最准确？','Thursday at two p.m. in Room B.','Tuesday at two p.m. in Room B.','Thursday at four p.m. in Room B.','Thursday at two p.m. in Room D.','保留终点日期、不变时间和最终教室。14:00 是下午两点。'),
 m('两名组员对采访中的一个地名记录不同。哪两步最能核实受访者本意？','Replay the relevant part together.','Ask the speaker to spell the name.','Use whichever name is shorter.','Choose the name with more online hits.','核实原始语音，并请说话者拼出疑难词。搜索结果多不代表本次指的是该地。'),
 o('听力练习总把改期前的时间当答案。把“定位问题→制定办法→试练→检验”排成可执行计划。',['Compare my old answers with the recordings.','Decide to cross out cancelled times.','Try this on five new messages.','Count how often I still choose the old time.'],'比较新旧错误率比重复背熟原答案更能检验办法是否管用。'),
 s('想借订书机却忘了 stapler 的读音。哪句话既能说明功能，又不会被理解为借胶带或剪刀？','May I borrow the tool that joins sheets with small metal pins?','May I use the roll that sticks pages together?','Can I borrow the tool that cuts paper into strips?','Could you lend me the machine that prints these pages?','用上位词 tool 和独特用途描述物品，可在词汇短缺时继续交流。')
),
L(B,'院子里的电影院','情感反差|动作倒推|替代关系|视角转换|首尾照应','五题共用一篇故事。先读完，确定主人公真正想找回什么。每空都要兼顾搭配、邻句以及结尾。',
 s(cloze+'Which verb fits (1)?','missed','feared','recorded','copied','在家能看电影，却缺少大家一起笑的声音。but 把能做到的事和遗憾作对比。'),
 s(cloze+'Which adjective fits (2)?','dirty','low','thin','narrow','洗墙两遍针对的是污渍，不能改变墙的高度、厚度或宽度。'),
 s(cloze+'Which action did the neighbours avoid at (3)?','cancelling','advertising','discussing','repeating','票被吹走并未使放映取消，大家改为免费入场。instead of 后接原本可能采取的行动。'),
 f(cloze+'填第 (4) 空。用一个以 a 开头、表示全体观众的八字母名词。','audience','后文众多笑脸指向观众。eyes on the audience 与 not the screen 构成对比。'),
 s(cloze+'Which word completes (5) and explains why the writer is happy?','back','away','out','off','get something back 表示失而复得。虽然电影院没有重开，作者找回了共同欢笑的体验。')
),
L(B,'流动图书馆的五个空','语篇时态|序数词拼写|关系代词|叙事被动|不定式补语','按同一篇材料完成五个空。观察时间信号，判断动作方向，最后检查不规则变化和拼写。',
 f(book+'第 (1) 空，按“从那以后一直到现在”的意思填两词。','has visited','Since then 表示从过去某时延续到现在的经历，主语 it 是单数。'),
 f(book+'第 (2) 空，写出序数词的完整英文拼写。','twentieth','表示当天第几位访客。twenty 去 y 改 ie 再加 th。'),
 s(book+'Which word fits (3)?','who','whom','whose','where','先行词 a boy 指人，从句缺主语。whom 不能在这里作主语。'),
 f(book+'第 (4) 空，按昨天的时间线用一般过去时被动语态，填两词。','was given','司机给了我种子，I 是接受者。give 的过去分词是 given。'),
 f(book+'第 (5) 空，按 ask somebody 做某事的结构填两词。','to grow','ask somebody to do something 表示请某人做某事。')
),
L(B,'操场温度小调查','宾语从句问原因|读数名词|比较级差量|介词搭配|固定短语','一个线索有时隔着几句。例如先看调查目的，再用数据的单位和文章结尾检查填词。',
 s(court+'Which word at (1) asks for a cause?','why','where','whether','whose','why 引导 know 的宾语从句，表达想弄清的具体问题，即操场为什么热。whether 仅询问是否如此。'),
 f(court+'第 (2) 空，填一个词，表示两次记录的读数。','readings','reading 作读数讲时可数，two 后用复数。'),
 f(court+'第 (3) 空，填一个词。','higher','than 引出比较对象，six degrees 是相差程度。'),
 f(court+'第 (4) 空，填以 w 开头的介词。','with','share the results with somebody 表示和某人分享结果。'),
 s(court+'Which form fits (5)?','surprise','surprising','surprised','surprisingly','to our surprise 是表示出乎意料的插入语，物主限定词后接名词。')
),
L(C,'外婆的花园','事件顺序|词义引申|对话含意|证据配对|标点与语气','区分人物眼中的同一个词。前文叙事中的具体动作，可能在结尾才显出第二层含义。',
 o(story+'Put these events in time order.',['Jo brought a pot.','Grandma taught Jo useful skills.','A leaf appeared.','Grandma brought out the chessboard again.'],'等待发芽的三周里已经发生了学习与陪伴，最后又回到下棋。'),
 s(story+'What does Grandma most likely mean by “my garden” at the end?','Her growing bond with Jo.','A garden beside her old house.','The whole block of flats.','A group of plants on the roof.','三周前植物还未发芽，开始成长的是两人的关系。'),
 s(story+'Why does Grandma say it is a little early at first?','The pot contains no visible plant yet.','Jo arrives before breakfast.','It is too late to move house.','There is no room for a pot.','她看向褐色表面，质疑眼前这盆土能不能立即叫花园。'),
 m(story+'Which TWO details best support the idea that the wait itself was valuable?','Jo came every evening.','Grandma passed on several skills.','The surface was brown.','A leaf appeared in the morning.','持续相伴和技能分享直接说明等待期间已有收获。'),
 s(story+'What does “Finally!” suggest when read with the earlier details?','Relief after a long wait.','Doubt about the move.','Anger about losing at chess.','Fear of being late for class.','刚刚看到叶子，先前又一直等待，感叹号突出愿望达成的激动。')
),
L(C,'给地图加个问号','变量混杂|指代链|比较逻辑|修正结论|说明文结构','区分第一轮结果、复测的设计及结论的适用范围。almost、may、only 等小词会改变说法的强弱。',
 s(science+'Why was the first comparison unfair?','The two sides were tested on different days.','Only one side appeared on the map.','The pupils used two meters at once.','The second test lasted a week.','初次把周日与周一相比，日期变化可能影响噪声。'),
 s(science+'What does “this” in “They repeated this” mean?','Testing both sides at the same time.','Drawing a question mark.','Taking turns to read the map.','Testing only on a Sunday.','this 指上一句同步测量两侧的行动。'),
 m(science+'Which TWO details make the later comparison more useful?','They used identical meters.','They repeated the paired measurements.','They kept only the Sunday results.','They tested both sides at night as well.','相同型号和多次配对能改善可比性，文中没有夜间测量。'),
 s(science+'Which conclusion best fits the second test?','During the mornings tested, the difference was small.','Both sides were silent every morning.','Sunday was always the quietest day.','The two sides were equally noisy at all times.','差距几乎消失不等于街道没有声音，也不能推至所有时段。'),
 o(science+'How did the pupils develop their investigation?',['Notice a possible difference.','Change the way of comparing.','Find a much smaller gap.','Mark the first result as uncertain.'],'先观察再改变设计，用新证据评价第一次结果。')
),
L(C,'读书该只看本数吗','让步观点|举例作用|反问意图|观点依据|标题范围','找出作者承认的好处、随后提出的局限以及最后的具体主张。反问常引导读者重新判断。',
 s(view+'What benefit of counting books does the writer accept?','It is easy to track progress in numbers.','It always makes readers choose longer books.','It shows how well a play is understood.','It prevents competition.','作者承认计数方便，看到数字增长也会高兴。'),
 s(view+'Why mention the three short books?','To show how a target can change a choice.','To list the best books for beginners.','To explain why a novel was boring.','To compare the prices of books.','为赶目标放下喜欢的长篇，说明指标会左右选书。'),
 s(view+'Why ask “Who learnt more?”','To question whether totals alone show learning.','To request a list of the three titles.','To show that acting is quicker than reading.','To prove that reading a play is always best.','作者没给出谁学得更多的定论，问题用来挑战单一指标。'),
 m(view+'Which TWO record entries both go beyond a total in the way suggested?','Why did the hero keep the letter?','I would act out the last meeting.','Pages finished today: 23.','Books this month: three.','追问主人公为什么留下信件、设想表演最后一次会面，都体现了具体思考。页数与本数仍然只是数量。'),
 s(view+'Which title best covers the whole passage?','A Reading Record with Room for Ideas','How to Read Three Books in a Week','A School Without Reading Records','Why Everyone Should Direct a Play','作者希望保留记录并加入思考，不要求取消记录或统一表演。')
),
L(C,'展览的六句五空','主语延续|回指结果|设问承接|建议并列|指向下文','同一篇展览日记分成五段。每段从相同六句中选一句，通篇每句只用一次。有一句多余，不能只凭话题猜。',
 gap('Our class had a box of photos and an empty hall. The floor had to stay clear. ___ We used a ladder for the top row.','F','the top row 和梯子说明照片被挂到高处。其余选项不能交代首次布置。'),
 gap('Even the lowest photo was two metres above the floor. ___ One child had to stand on a chair to get a good look.','A','This 回指最低的照片也太高。后一句是矮个参观者看不清的例子。'),
 gap('We wanted to know what the visitors themselves thought. ___ Our teacher had an answer: ask them at the exit.','B','前面是想了解的事，后面给具体解决方法。中间需要问怎样查明。'),
 gap('Visitors had two different ideas. ___ Others wanted copies on low tables.','D','Some 和 Others 分别引出两群人的建议。'),
 m(insert+'We moved every photo down. ___ We still had to put the labels beside them. 按选项正文选出适合空格的句子和它与下句的联系。','句子 C','The next sentence names the remaining task.','句子 E','The next sentence explains the rise in visitor numbers.','C 指出还剩一件事，下句明确是贴标签。E 要有已知数量，文中没有这个前提。')
),
L(C,'给五位伙伴找项目','技能与地点|媒介限制|工作对象|时间交集|否定条件','每次面对同一组六项活动。把报名人的要求拆成想做、能做、不能做三列，交叉筛选。五个人各选一项，留下一项。',
 match('Sue wants to learn a craft from a teacher in real time. She cannot leave home.','F','直播课既有实时教学，又不用出门。录像教程不满足实时要求。'),
 match('Dan likes working with sound but does not want to speak into a microphone. He can only work from home.','B','只处理别人的录音，且可以在家操作。'),
 match('Kai wants to hear stories from the people who run shops. He is free on Tuesday and can travel.','D','要与店主直接交流，画地图不包含采访。周二属于工作日。'),
 match('Ann is free on Saturday only. She wants to make something with her hands and owns no tools.','C','现场课提供工具，日期也吻合。周日线上课与时间冲突。'),
 s(menu+'Lee wants to tell stories into a microphone this weekend but cannot edit audio. Which project fits him? 以选项正文中的项目编号为准。','项目 A · 周末录音','项目 B · 居家剪辑','项目 D · 工作日采访','项目 E · 绘制地图','项目 A 在周末录制本地故事，无需剪辑，符合 Lee 的时间和技能条件。')
),
L(C,'在图表和文字间切换','比例比较|图例识读|广告核实|多源整合|证据边界','先核对单位和图例。总人数不同，不能只比人数。公告更新时保留没变的条件，再检查是否漏读限制。',
 v([[12,20,15,30],[9,12,16,32],[18,20,24,30]],([a,b,c,d])=>f('Survey: Class A — '+a+' of '+b+' pupils cycle. Class B — '+c+' of '+d+' pupils cycle. What percentage of Class A cycle? 只填百分号前的整数。',a*100/b,'分母用 A 班总人数。'+a+'÷'+b+'＝'+a*100/b+'%。B 班虽骑车人数较多，比例较低。')),
 s('Key: ★ = ten visitors, ☆ = five. Wed ★★☆, Thu ★★★, Fri ★☆☆. Which statement matches the chart?','Thursday had five more visitors than Wednesday.','Friday had the most visitors.','Wednesday and Friday had equal totals.','Thursday had twice as many visitors as Friday.','依图例，周三 25、周四 30、周五 20。'),
 m('Poster: “Free entry for all!” Small print: “Weekend visitors pay ¥10. Guided walks cost ¥5 extra every day.” Which TWO details should a visitor know?','A ticket costs money on Sunday.','The guided walk costs extra on Monday.','A weekend ticket includes a guided walk.','Weekday entry costs ten yuan.','区分入场费和导览费，周末入场收费，导览每天另计。'),
 s('Route card: Gate → Pond → Tower → Pier. Update: Tower closed. From the pond, go to the bridge instead, then rejoin the route at the pier. What is the last stop before the pier now?','The bridge.','The pond.','The tower.','The gate.','替换路段从水塘到桥，再到码头。'),
 s('A club poster says “Our videos make everyone read more.” Survey: 24 of 30 club members said they read more after watching. Others were not asked. Which revision is best supported?','Most members surveyed reported reading more afterwards.','The videos made all members read longer.','Most pupils at school dislike reading.','Six members stopped reading entirely.','24 人占受访者大多数。自述的先后关系不能证明所有人的变化都是视频造成的。')
),
L(D,'节庆与文化讲解','词义迁移|释义策略|礼貌确认|比较文化|避免刻板印象','向不熟悉当地习俗的人说明事物时，可先说类别，再说材料、用途和故事。不同家庭的做法可能不同。',
 s('“The paper artist runs a class for visitors. Her new show runs until May.” What does the second runs mean?','continues','manages','moves quickly','uses up','until May 限定展期，表持续。第一个 runs 才是组织。'),
 m('你给初次接触粽子的朋友解释 zongzi。哪些句子既符合事实又能帮朋友想象食物本身？','It is made with sticky rice.','It is usually wrapped in leaves.','It is a kind of rice paper for writing.','It must have the same sweet filling everywhere.','先说主料和包裹方式。馅料有甜有咸，不能一概而论。'),
 s('Your host says “Make yourself at home.” You want to take a photo of a family painting. What is a polite way to check first?','Would it be all right if I took a photo of this painting?','You said it was my home, so I took a photo.','I suppose everyone may post this painting online.','Please show me the pictures I have already taken.','表示欢迎不等于授权拍摄，先征求同意。'),
 s('Mei: We make lanterns with our neighbours. Leo: We decorate our street with lights together, too. Which comparison is accurate?','Both describe a shared activity involving light.','Both families make paper lanterns.','Both mention the same date.','The two activities have exactly the same meaning.','二者都有与灯光有关的集体活动。日期、材料、节日意义均不能由原话推出。'),
 s('After visiting one family, Ben wrote “People here always eat dinner at six.” Which change keeps his observation but limits the claim?','The family I visited ate at six that evening.','No family here eats after six.','Dinner is generally over by six here.','The whole city prefers early dinners.','一次观察只能支持具体对象和场合，可通过限定主语与时间改写。')
),
L(D,'从构词到句型','复合修饰|否定前缀|形容词后缀|感叹结构|反意问句','先判断缺哪种成分，再考虑词形。表示时长的复合修饰语中名词用单数。反意问句要回看主句的肯否、时态和主语。',
 s('Choose the correct notice for a walk lasting thirty minutes.','Join us for a thirty-minute walk.','Join us for a thirty-minutes walk.','Join us for a thirty minute’s walk.','Join us for a thirty-minutes’ walk.','有冠词 a，且用复合形容词修饰 walk，写 thirty-minute。'),
 f('The notice says “No one is allowed to enter.” The guide says, “They ___ (allow) entry here.” 给 allow 加表示否定的三字母前缀，填一个词。','disallow','dis- 可表示否定。disallow entry 表示不允许进入。'),
 f('The small engine makes a lot of noise. It is very ___ (noise). 写出表示吵闹的形容词。','noisy','noise 去掉末尾 e 后加 y，作表语。'),
 m('Which TWO sentences express surprise with the correct word order?','What a clever idea it is!','How clever the idea is!','How a clever idea it is!','What clever the idea is!','what 引出名词词组，how 直接修饰形容词，后接陈述语序。'),
 s('Nobody left a message, ___? 采用 they 指代不确定的人。','did they','didn’t they','do they','were they','Nobody 自带否定含义，附加问句用肯定式。left 在这里是一般过去时，助动词用 did。')
),
L(D,'把初稿改成投稿','明确读者|用例子展开|统一人称|消除歧义|段落闭合','先按要求圈出读者、目的与要点。初稿写完后，检查每句话能否支持主旨，尤其检查代词、前后时态和标点。',
 s('校刊征集写给新同学的迎新短文，要求用第二人称直接欢迎读者并引出一个校园去处。哪句最贴合？','Welcome to our school! Have you found our reading garden yet?','I showed new students the garden last year.','Dear teachers, please open the garden earlier.','New students often ask where the garden is.','直接称呼新读者并引出花园，符合双方关系和目的。'),
 s('Draft: “You can make friends by sharing a small task.” Which example develops this point?','Ask a classmate to water the tomato plants with you.','Remember that every plant needs light.','Our garden was built six years ago.','Some friends live far from the school.','例子须同时包含合作对象和具体任务，不能只有相同名词。'),
 f('写给单个新生。You may feel shy. Give ___ (you) time to settle in. 填反身代词。','yourself','主语是祈使句省略的 you，受益者也是同一位读者。'),
 s('“Mia showed Amy her sketch.” 要明确这幅画是 Amy 画的。应改成哪句？','Mia showed Amy the sketch Amy had drawn.','Mia showed Amy a sketch of Amy.','Mia showed her sketch to Amy.','Amy saw a sketch beside Mia.','画的是谁与谁画的不同。把创作者写成从句主语可消除歧义。'),
 o('按“欢迎→介绍地点→给出可参加的具体任务→祝愿”排好稿件，再换个地点独立写一段。',['Welcome to your new school!','Our garden is just behind the library.','There you can help us collect seeds on Friday.','I hope you will feel at home here soon.'],'There 承接地点，结尾回应新生适应校园的需要。')
)
]
