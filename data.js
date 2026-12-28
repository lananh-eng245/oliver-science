/* Nội dung ôn tập. Sửa câu hỏi ở đây, không cần đụng tới app.js.
   mc:   [câu hỏi, đáp án đúng, [đáp án sai], giải thích tiếng Việt, hình (tùy chọn)]
   tf:   [câu, true/false, giải thích]
   write: [câu hỏi, [các cụm từ đúng thứ tự], câu hỏi tiếng Việt, hình (tùy chọn)]
   bank: { s:[["trước ___ sau","đáp án"]], extra:["từ thừa"] }
   sort: { q, bins:[tên nhóm], items:[[hình, chữ, số thứ tự nhóm]] }   venn: bins = [trái, cả hai, phải] */
const UNITS = [
{
  id: 'u1', no: '3.4', title: 'Sorting humans', vi: 'Phân loại con người',
  words: [
    ['similar', 'the same in some ways, but not exactly the same', 'giống nhau, tương tự', 'Twins look very similar.', 1],
    ['different', 'not the same', 'khác nhau', 'We have different hair colours.', 1],
    ['fingerprint', 'the pattern of curved lines on the end of your finger or thumb', 'dấu vân tay', 'Nobody else has my fingerprint.', 1],
    ['identify', 'to look at someone or something and say who or what it is', 'nhận ra, xác định', 'Can you identify this animal?', 1],
    ['tally', 'to count things by drawing one line for each thing', 'đếm bằng cách gạch vạch', 'We tally the children with brown eyes.', 1],
    ['trait', 'something about a person that we can see, such as hair colour', 'đặc điểm', 'Eye colour is a trait.'],
    ['height', 'how tall a person is', 'chiều cao', 'We measure height with a ruler.'],
    ['age', 'how old a person is', 'tuổi', 'My friend and I are the same age.'],
    ['freckles', 'small brown spots on a person\'s skin', 'tàn nhang', 'He has freckles on his nose.'],
    ['skin tone', 'how light or dark a person\'s skin is', 'màu da', 'People have different skin tones.']
  ],
  learn: [
    { h: 'People are similar and different', p: ['All humans have similar bodies: a head, two arms and two legs.', 'But no two people are exactly the same. Look at Mia and Leo.'], vi: 'Con người giống nhau ở vài điểm và khác nhau ở vài điểm. Similar là giống, different là khác.', pic: 'pair' },
    { h: 'We can sort humans by traits we can see', list: ['eye colour', 'hair colour', 'height', 'skin tone', 'age', 'gender'], p: ['We can put people into groups when they share a trait.'], vi: 'Ta chia người thành nhóm theo đặc điểm nhìn thấy được: màu mắt, màu tóc, chiều cao, màu da, tuổi, giới tính.' },
    { h: 'Every fingerprint is different', p: ['Lines on your fingertips make a pattern. There are three main shapes: loop, whorl and arch.', 'Every person has a different fingerprint, so it can help us identify people.'], vi: 'Có 3 kiểu vân tay: loop (vòng móc), whorl (xoáy tròn), arch (vòm). Vân tay mỗi người đều khác nhau.', pic: 'prints' },
    { h: 'We can tally to count each group', p: ['Draw one line for each person. The fifth line goes across the other four.'], vi: 'Mỗi người gạch 1 vạch, vạch thứ 5 gạch chéo qua 4 vạch trước. Một bó là 5.', pic: 'tally' }
  ],
  acts: [
    { id: 'mc', name: 'Choose the answer', vi: 'Trắc nghiệm', mc: [
      ['What does "similar" mean?', 'the same in some ways', ['not the same at all', 'very tall', 'easy to count'], 'Similar là giống nhau ở vài điểm, nhưng không giống hệt.'],
      ['Which word means "not the same"?', 'different', ['similar', 'identify', 'group'], 'Different là khác nhau.'],
      ['Which one can help us identify a person?', 'a fingerprint', ['a pencil', 'a school bag', 'a pair of socks'], 'Mỗi người có vân tay khác nhau, nên vân tay giúp nhận ra một người.'],
      ['Which fingerprint shape is this?', 'whorl', ['loop', 'arch', 'square'], 'Whorl là vân xoáy tròn ở giữa.', 'print:whorl'],
      ['Which fingerprint shape is this?', 'arch', ['loop', 'whorl', 'circle'], 'Arch là vân hình vòm, đi lên rồi đi xuống như ngọn đồi.', 'print:arch'],
      ['Which fingerprint shape is this?', 'loop', ['whorl', 'arch', 'star'], 'Loop là vân đi vào, vòng lại rồi đi ra cùng một phía.', 'print:loop'],
      ['We measure people with a ruler on the wall. What are we sorting them by?', 'height', ['age', 'eye colour', 'hair colour'], 'Đo bằng thước là đo chiều cao (height).'],
      ['Which trait can we see?', 'hair colour', ['favourite food', 'best subject', 'pet\'s name'], 'Màu tóc nhìn thấy được. Món ăn yêu thích thì không nhìn thấy được.'],
      ['What are freckles?', 'small spots on the skin', ['lines on the thumb', 'a kind of glasses', 'long hair'], 'Freckles là tàn nhang, các đốm nhỏ trên da.', 'face:freckles'],
      ['Ana and Ben are both 8 years old. What is similar about them?', 'their age', ['their height', 'their eyes', 'their hair'], 'Cùng 8 tuổi nghĩa là giống nhau về tuổi (age).']
    ] },
    { id: 'tf', name: 'True or false', vi: 'Đúng hay sai', tf: [
      ['Two people can have the same fingerprint.', false, 'Vân tay của mỗi người đều khác nhau.'],
      ['People are similar in some ways and different in others.', true, 'Con người có điểm giống và điểm khác nhau.'],
      ['We can sort humans by their eye colour.', true, 'Màu mắt là đặc điểm nhìn thấy được.'],
      ['"Different" means exactly the same.', false, 'Different nghĩa là khác nhau.'],
      ['Loop, whorl and arch are shapes of fingerprints.', true, 'Đây là 3 kiểu vân tay.'],
      ['All children in Grade 3 have the same height.', false, 'Mỗi bạn có chiều cao khác nhau.'],
      ['We tally to find out how many there are.', true, 'Tally là gạch vạch để đếm số lượng.'],
      ['Everybody has freckles.', false, 'Chỉ một số người có tàn nhang.']
    ] },
    { id: 'face', name: 'Look and describe', vi: 'Nhìn hình, tả người', face: [
      ['mia', [['Mia is a', ['girl', 'boy'], 'girl'], ['She has', ['long', 'short'], 'long', 'hair.'], ['Her hair is', ['black', 'blonde'], 'black'], ['She has', ['brown', 'blue'], 'brown', 'eyes.']]],
      ['leo', [['Leo is a', ['girl', 'boy'], 'boy'], ['He has', ['long', 'short'], 'short', 'hair.'], ['His hair is', ['black', 'blonde'], 'blonde'], ['He has', ['brown', 'blue'], 'blue', 'eyes.']]],
      ['zoe', [['Zoe is a', ['girl', 'boy'], 'girl'], ['She has', ['light', 'dark'], 'dark', 'skin.'], ['She has', ['long', 'short'], 'long', 'hair.'], ['She is wearing', ['glasses', 'a hat'], 'glasses']]],
      ['ben', [['Ben is a', ['girl', 'boy'], 'boy'], ['His hair is', ['red', 'black'], 'red'], ['He has', ['light', 'dark'], 'light', 'skin.'], ['He has', ['freckles', 'glasses'], 'freckles', 'on his face.']]]
    ] },
    { id: 'pair', name: 'Similar or different', vi: 'So sánh hai bạn', mc: [
      ['Mia and Ana: what is similar?', 'hair colour', ['hair length', 'skin tone', 'eye colour'], 'Cả hai bạn đều có tóc đen.', 'faces:mia,ana'],
      ['Mia and Leo: what is different?', 'hair colour', ['number of eyes', 'number of ears', 'number of heads'], 'Mia tóc đen, Leo tóc vàng.', 'faces:mia,leo'],
      ['Leo and Ben: what is similar?', 'They both have short hair.', ['They both have freckles.', 'They both have red hair.', 'They both have glasses.'], 'Cả Leo và Ben đều tóc ngắn.', 'faces:leo,ben'],
      ['Zoe and Ken: what is similar?', 'They both wear glasses.', ['They both have long hair.', 'They are both girls.', 'They both have blonde hair.'], 'Cả Zoe và Ken đều đeo kính.', 'faces:zoe,ken'],
      ['Mia and Zoe: what is different?', 'Zoe wears glasses, Mia does not.', ['Mia has short hair, Zoe has long hair.', 'Mia is a boy, Zoe is a girl.', 'Zoe has blonde hair, Mia has black hair.'], 'Zoe đeo kính còn Mia thì không.', 'faces:mia,zoe']
    ] },
    { id: 'bank', name: 'Complete the sentences', vi: 'Điền từ vào chỗ trống', bank: [
      { s: [['Twins look very ___.', 'similar'], ['Black hair and red hair are ___.', 'different'], ['The lines on your thumb make a ___.', 'fingerprint'], ['I can ___ my friend by her red hair.', 'identify'], ['We ___ the children to count them.', 'tally']], extra: ['freckles'] },
      { s: [['A tall child and a short child have different ___.', 'heights'], ['She is eight and I am eight. We are the same ___.', 'age'], ['The small brown spots on his nose are ___.', 'freckles'], ['Hair colour is a ___ we can see.', 'trait'], ['A round fingerprint shape is called a ___.', 'whorl']], extra: ['tally'] }
    ] },
    { id: 'sort', name: 'Sort into groups', vi: 'Phân loại', sort: [
      { q: 'Which traits can we see on a person?', bins: ['We can see it', 'We cannot see it'], items: [['eye', 'eye colour', 0], ['ruler', 'height', 0], ['girl', 'hair length', 0], ['pizza', 'favourite food', 1], ['music', 'favourite song', 1], ['cake', 'birthday', 1]], vi: 'Ta phân loại người theo đặc điểm nhìn thấy được.' },
      { q: 'Sort the children by hair length.', bins: ['Long hair', 'Short hair'], items: [['@mia', 'Mia', 0], ['@leo', 'Leo', 1], ['@zoe', 'Zoe', 0], ['@ken', 'Ken', 1], ['@ana', 'Ana', 1], ['@ben', 'Ben', 1]], vi: 'Mia và Zoe tóc dài, các bạn còn lại tóc ngắn.' },
      { q: 'Put each child in the Venn diagram.', venn: 1, bins: ['Only black hair', 'Both', 'Only glasses'], items: [['@mia', 'Mia', 0], ['@ken', 'Ken', 2], ['@zoe', 'Zoe', 1], ['@ana', 'Ana', 0]], vi: 'Phần giữa dành cho bạn vừa có tóc đen vừa đeo kính: Zoe. Ken đeo kính nhưng tóc nâu.' }
    ] },
    { id: 'tally', name: 'Read the tally chart', vi: 'Đọc bảng đếm', mc: [
      ['How many children have brown eyes?', '12', ['10', '7', '13'], 'Hai bó 5 là 10, thêm 2 vạch là 12.', 'tally:Brown=12,Blue=4,Green=2'],
      ['Which eye colour do the fewest children have?', 'green', ['brown', 'blue', 'They are the same'], 'Fewest là ít nhất. Green chỉ có 2 vạch.', 'tally:Brown=12,Blue=4,Green=2'],
      ['How many children are there altogether?', '18', ['12', '16', '20'], '12 + 4 + 2 = 18.', 'tally:Brown=12,Blue=4,Green=2'],
      ['Which hair colour is the most common?', 'black', ['brown', 'blonde', 'red'], 'Most common là nhiều nhất. Black có 9 vạch.', 'tally:Black=9,Brown=6,Blonde=3,Red=1'],
      ['How many more children have black hair than brown hair?', '3', ['6', '9', '15'], '9 − 6 = 3.', 'tally:Black=9,Brown=6,Blonde=3,Red=1']
    ] },
    { id: 'write', name: 'Write your answer', vi: 'Xếp thành câu trả lời', write: [
      ['Write two ways we can sort humans.', ['We can sort', 'humans', 'by hair colour', 'and height.'], 'Viết 2 cách phân loại con người.'],
      ['Look at Leo and Ben. What is similar? What is different?', ['They both have', 'short hair,', 'but Ben has', 'red hair.'], 'Hai bạn giống nhau và khác nhau ở điểm nào?', 'faces:leo,ben'],
      ['Why can a fingerprint help us identify a person?', ['Every person', 'has', 'a different', 'fingerprint.'], 'Vì sao vân tay giúp ta nhận ra một người?', 'print:whorl']
    ] }
  ]
},
{
  id: 'u2', no: '3.5', title: 'Sorting living things', vi: 'Phân loại sinh vật',
  words: [
    ['breathe', 'to take air into your lungs and let it out', 'thở', 'Animals breathe to stay alive.', 1],
    ['sort', 'to put things into groups', 'phân loại', 'Sort the leaves by colour.', 1],
    ['group', 'people or things that are put together', 'nhóm', 'This group of animals has feathers.', 1],
    ['Venn diagram', 'overlapping circles that we use to sort things', 'biểu đồ Ven', 'The middle of a Venn diagram means both.', 1],
    ['living thing', 'something that is alive, such as a plant or an animal', 'sinh vật sống', 'A flower is a living thing.'],
    ['in common', 'shared by everything in a group', 'điểm chung', 'Birds have feathers in common.'],
    ['habitat', 'the place where an animal or a plant lives', 'môi trường sống', 'The sea is the habitat of a whale.'],
    ['fur', 'soft, thick hair that covers some animals', 'lông mao', 'A rabbit has soft fur.'],
    ['feathers', 'light, soft things that cover a bird', 'lông vũ', 'A parrot has colourful feathers.'],
    ['scales', 'small, hard plates that cover fish and snakes', 'vảy', 'A fish has shiny scales.'],
    ['zookeeper', 'a person who looks after animals in a zoo', 'người chăm sóc thú', 'The zookeeper feeds the tiger.']
  ],
  learn: [
    { h: 'Scientists sort living things into groups', p: ['Plants and animals are living things. There are so many that scientists put them into groups. This makes them easier to study.', 'Things in a group have something in common.'], vi: 'Nhà khoa học chia sinh vật thành nhóm để dễ nghiên cứu. Các vật trong một nhóm có điểm chung (in common).', em: ['tiger', 'spider', 'monkey', 'flower'] },
    { h: 'We can sort plants', list: ['with flowers or without flowers', 'leaf colour', 'leaf size', 'leaf shape'], p: [], vi: 'Phân loại cây: có hoa hay không có hoa. Phân loại lá: theo màu, kích thước, hình dạng.', em: ['sunflower', 'tulip', 'maple', 'leaf'] },
    { h: 'We can sort animals', list: ['body covering: fur, feathers or scales', 'body parts: with legs or without legs', 'number of legs: 2, 4 or more than 4', 'habitat: in water, or on land and in the air'], p: [], vi: 'Phân loại động vật: theo lớp phủ cơ thể, bộ phận cơ thể, số chân, nơi sống.', em: ['rabbit', 'parrot', 'fish', 'snail'] },
    { h: 'A Venn diagram shows what is shared', p: ['Each circle is one group. Things that belong to both groups go in the middle, where the circles overlap.'], vi: 'Con vật thuộc cả hai nhóm thì đặt ở phần giữa, chỗ hai vòng tròn chồng lên nhau.', pic: 'venn' }
  ],
  acts: [
    { id: 'mc', name: 'Choose the answer', vi: 'Trắc nghiệm', mc: [
      ['Why do scientists group living things?', 'to make them easier to study', ['to make them grow faster', 'to keep them warm', 'to teach them to breathe'], 'Chia nhóm giúp việc nghiên cứu dễ hơn.'],
      ['Which one is a living thing?', 'spider', ['car', 'balloon', 'guitar'], 'Con nhện là sinh vật sống. Ba vật kia không sống.'],
      ['What does "breathe" mean?', 'to take air in and out', ['to run very fast', 'to put into groups', 'to eat plants'], 'Breathe là thở: hít không khí vào và thở ra.'],
      ['What covers the body of a parrot?', 'feathers', ['fur', 'scales', 'a shell'], 'Vẹt là chim nên có lông vũ (feathers).', 'em:parrot'],
      ['What covers the body of a fish?', 'scales', ['feathers', 'fur', 'wool'], 'Cá có vảy (scales).', 'em:fish'],
      ['How many legs does an ant have?', '6', ['2', '4', '8'], 'Kiến là côn trùng, có 6 chân.', 'em:ant'],
      ['How many legs does a spider have?', '8', ['4', '6', '10'], 'Nhện có 8 chân.', 'em:spider'],
      ['Which animal has no legs?', 'snake', ['frog', 'chicken', 'bee'], 'Rắn không có chân.'],
      ['A fish and a whale are in one group. What do they have in common?', 'They live in water.', ['They have fur.', 'They have four legs.', 'They can fly.'], 'Cả hai đều sống dưới nước.'],
      ['Which is a way to sort leaves?', 'by shape', ['by number of legs', 'by body covering', 'by eye colour'], 'Lá được phân loại theo màu, kích thước, hình dạng.', 'em:maple'],
      ['In a Venn diagram, what goes in the middle?', 'things that belong to both groups', ['things in no group', 'only the biggest things', 'only plants'], 'Phần giữa là của những vật thuộc cả hai nhóm.']
    ] },
    { id: 'tf', name: 'True or false', vi: 'Đúng hay sai', tf: [
      ['A plant is a living thing.', true, 'Cây là sinh vật sống.'],
      ['A bicycle is a living thing because it moves.', false, 'Xe đạp chuyển động được nhưng không sống.'],
      ['All animals have four legs.', false, 'Có con 2 chân, 6 chân, 8 chân, có con không có chân.'],
      ['Things in a group have something in common.', true, 'Các vật trong nhóm có điểm chung.'],
      ['A snail has legs.', false, 'Ốc sên không có chân như các con vật khác, nó bò bằng phần cơ mềm dưới bụng.'],
      ['We can sort animals by their habitat.', true, 'Habitat là nơi sống.'],
      ['Every plant has flowers.', false, 'Có cây không có hoa, ví dụ dương xỉ (fern).'],
      ['A Venn diagram uses overlapping circles.', true, 'Biểu đồ Ven gồm các vòng tròn chồng lên nhau.']
    ] },
    { id: 'bank', name: 'Complete the sentences', vi: 'Điền từ vào chỗ trống', bank: [
      { s: [['We ___ air with our lungs.', 'breathe'], ['Scientists ___ living things into groups.', 'sort'], ['The sea is the ___ of a shark.', 'habitat'], ['A Venn ___ has overlapping circles.', 'diagram'], ['Birds have wings in ___.', 'common']], extra: ['fur'] },
      { s: [['A rabbit is covered in soft ___.', 'fur'], ['A duck is covered in ___.', 'feathers'], ['A snake is covered in ___.', 'scales'], ['A spider has eight ___.', 'legs'], ['We can sort leaves by colour, size and ___.', 'shape']], extra: ['habitat'] }
    ] },
    { id: 'cover', name: 'Help the zookeeper', vi: 'Phân loại động vật', sort: [
      { q: 'Sort the animals by body covering.', bins: ['Fur', 'Feathers', 'Scales'], items: [['tiger', 'tiger', 0], ['rabbit', 'rabbit', 0], ['parrot', 'parrot', 1], ['duck', 'duck', 1], ['fish', 'fish', 2], ['snake', 'snake', 2]], vi: 'Fur là lông mao, feathers là lông vũ của chim, scales là vảy.' },
      { q: 'Sort the animals by the number of legs.', bins: ['2 legs', '4 legs', 'More than 4 legs'], items: [['chicken', 'chicken', 0], ['penguin', 'penguin', 0], ['elephant', 'elephant', 1], ['frog', 'frog', 1], ['ant', 'ant', 2], ['spider', 'spider', 2]], vi: 'Kiến có 6 chân, nhện có 8 chân.' },
      { q: 'Sort the animals: with legs or without legs?', bins: ['With legs', 'Without legs'], items: [['ladybird', 'ladybird', 0], ['butterfly', 'butterfly', 0], ['lizard', 'lizard', 0], ['snail', 'snail', 1], ['worm', 'worm', 1], ['snake', 'snake', 1]], vi: 'Ốc sên, giun và rắn không có chân.' },
      { q: 'Sort the animals by habitat.', bins: ['Lives in water', 'Lives on land or in the air'], items: [['shark', 'shark', 0], ['octopus', 'octopus', 0], ['whale', 'whale', 0], ['elephant', 'elephant', 1], ['eagle', 'eagle', 1], ['bee', 'bee', 1]], vi: 'Habitat là nơi con vật sống.' }
    ] },
    { id: 'plants', name: 'Living things and plants', vi: 'Sinh vật và thực vật', sort: [
      { q: 'Is it a living thing?', bins: ['Living thing', 'Not a living thing'], items: [['monkey', 'monkey', 0], ['flower', 'flower', 0], ['spider', 'spider', 0], ['ball', 'football', 1], ['car', 'car', 1], ['balloon', 'balloon', 1]], vi: 'Động vật và thực vật là sinh vật sống.' },
      { q: 'Look at the pictures. Can you see flowers?', bins: ['With flowers', 'Without flowers'], items: [['sunflower', 'sunflower', 0], ['tulip', 'tulip', 0], ['rose', 'rose', 0], ['fern', 'fern', 1], ['pine', 'pine tree', 1], ['herb', 'leafy plant', 1]], vi: 'Nhìn hình để chia cây thành nhóm có hoa và không có hoa.' }
    ] },
    { id: 'venn', name: 'Venn diagrams', vi: 'Biểu đồ Ven', sort: [
      { q: 'Can it fly? Can it swim?', venn: 1, bins: ['Only flies', 'Both', 'Only swims'], items: [['butterfly', 'butterfly', 0], ['bee', 'bee', 0], ['duck', 'duck', 1], ['fish', 'fish', 2], ['whale', 'whale', 2]], vi: 'Vịt vừa bay vừa bơi được nên ở giữa.' },
      { q: 'Does it have wings? Does it have exactly 2 legs?', venn: 1, bins: ['Only wings', 'Both', 'Only 2 legs'], items: [['bee', 'bee', 0], ['ladybird', 'ladybird', 0], ['parrot', 'parrot', 1], ['penguin', 'penguin', 1], ['girl', 'human', 2]], vi: 'Chim có cánh và 2 chân nên ở giữa. Ong có cánh nhưng có 6 chân. Người có 2 chân nhưng không có cánh.' }
    ] },
    { id: 'odd', name: 'Odd one out', vi: 'Tìm từ khác loại', mc: [
      ['Which one does not belong?', 'car', ['tiger', 'flower', 'spider'], 'Xe hơi không phải sinh vật sống.', 'em:car,tiger,flower,spider'],
      ['Which one does not belong?', 'snake', ['tiger', 'rabbit', 'monkey'], 'Rắn có vảy, ba con kia có lông mao (fur).', 'em:tiger,snake,rabbit,monkey'],
      ['Which one does not belong?', 'elephant', ['shark', 'octopus', 'whale'], 'Voi sống trên cạn, ba con kia sống dưới nước.', 'em:shark,octopus,elephant,whale'],
      ['Which one does not belong?', 'worm', ['ant', 'bee', 'ladybird'], 'Giun không có chân, ba con kia có 6 chân.', 'em:ant,bee,ladybird,worm'],
      ['Which one does not belong?', 'fish', ['parrot', 'duck', 'chicken'], 'Cá có vảy, ba con kia là chim, có lông vũ.', 'em:parrot,fish,duck,chicken']
    ] },
    { id: 'write', name: 'Write your answer', vi: 'Xếp thành câu trả lời', write: [
      ['Why do scientists put living things into groups?', ['Living things', 'in groups', 'are easier', 'to study.'], 'Vì sao nhà khoa học chia sinh vật thành nhóm?', 'em:tiger,flower,spider'],
      ['Write two ways we can sort animals.', ['We can sort', 'animals', 'by habitat', 'and number of legs.'], 'Viết 2 cách phân loại động vật.', 'em:fish,rabbit,ant'],
      ['A duck and a parrot are in the same group. What do they have in common?', ['They both', 'have', 'feathers', 'and wings.'], 'Vịt và vẹt có điểm gì chung?', 'em:duck,parrot']
    ] }
  ]
},
{
  id: 'u3', no: '4.1', title: 'Hearing and touch', vi: 'Thính giác và xúc giác',
  words: [
    ['hearing', 'the sense that uses your ears', 'thính giác', 'Hearing helps us know a car is coming.', 1],
    ['touch', 'the sense that uses your skin to feel', 'xúc giác', 'Touch tells me the ice is cold.', 1],
    ['loud', 'making a lot of noise', 'to, ồn', 'The motorbike is very loud.', 1],
    ['quiet', 'making very little noise', 'yên tĩnh, nhỏ', 'A clock makes a quiet sound.'],
    ['sense', 'a way your body finds out about the world', 'giác quan', 'We have five senses.'],
    ['sense organ', 'a part of the body that we use to sense, such as the ears', 'cơ quan cảm giác', 'The nose is a sense organ.'],
    ['sight', 'the sense that uses your eyes', 'thị giác', 'Sight helps us read a book.'],
    ['smell', 'the sense that uses your nose', 'khứu giác', 'I use smell to find the pizza.'],
    ['taste', 'the sense that uses your tongue', 'vị giác', 'Taste tells us the cake is sweet.'],
    ['rough', 'not flat or even when you touch it', 'thô ráp, nhám', 'Sandpaper feels rough.'],
    ['smooth', 'flat and even when you touch it', 'nhẵn, mịn', 'A mirror feels smooth.'],
    ['blindfold', 'a piece of cloth that covers your eyes', 'khăn bịt mắt', 'I cannot see with a blindfold on.']
  ],
  learn: [
    { h: 'We have five senses', p: ['Each sense uses a sense organ. Our senses tell us about the world.'], vi: 'Chúng ta có 5 giác quan. Mỗi giác quan dùng một cơ quan của cơ thể.', pic: 'senses' },
    { h: 'Hearing uses your ears', p: ['Your ears are hearing all the time. Some sounds are loud, like a trumpet. Some sounds are quiet, like a clock.', 'With a blindfold on, you can still point to a sound. Your ears help you know where it comes from.'], vi: 'Tai luôn luôn nghe. Âm thanh to là loud, âm thanh nhỏ là quiet hoặc soft. Bịt mắt vẫn chỉ được hướng phát ra âm thanh vì tai giúp ta biết điều đó.', em: ['trumpet', 'clock'] },
    { h: 'Touch uses your skin', p: ['You have skin all over your body, so you can feel things with all of it, not only your hands.', 'Pain is useful. It tells you to move away from something that can hurt you.'], list: ['hot or cold', 'rough or smooth', 'wet or dry'], vi: 'Da ở khắp cơ thể đều cảm nhận được: nóng, lạnh, nhám, nhẵn, ướt, khô. Cảm giác đau báo cho ta tránh xa vật nguy hiểm.', em: ['fire', 'ice'] }
  ],
  acts: [
    { id: 'mc', name: 'Choose the answer', vi: 'Trắc nghiệm', mc: [
      ['How many senses do we have?', 'five', ['two', 'three', 'ten'], 'Chúng ta có 5 giác quan.'],
      ['Which sense organ do we use for hearing?', 'ears', ['eyes', 'skin', 'nose'], 'Hearing dùng tai (ears).'],
      ['Which sense organ do we use for touch?', 'skin', ['tongue', 'ears', 'eyes'], 'Touch dùng da (skin).'],
      ['Which one makes the quietest sound?', 'a pin dropping', ['a motorbike', 'a trumpet', 'a scream'], 'Cây kim rơi gần như không nghe thấy.'],
      ['Which word means "making a lot of noise"?', 'loud', ['quiet', 'smooth', 'rough'], 'Loud là to, ồn.'],
      ['How does sandpaper feel?', 'rough', ['smooth', 'wet', 'cold'], 'Sandpaper là giấy nhám, sờ thấy nhám (rough).'],
      ['How does an ice cube feel?', 'cold and wet', ['hot and dry', 'rough and dry', 'hot and wet'], 'Đá lạnh và ướt.', 'em:ice'],
      ['You wear a blindfold. A friend rings a bell. How can you point to the bell?', 'I use my hearing.', ['I use my sight.', 'I use my taste.', 'I use my smell.'], 'Bịt mắt thì không nhìn được, nhưng tai vẫn nghe được hướng của tiếng chuông.', 'em:bell'],
      ['You touch a hot cup. What does your skin tell you?', 'It is hot, so move your hand.', ['It is loud, so cover your ears.', 'It is sweet, so drink it.', 'It is dark, so turn on a light.'], 'Da báo nóng để ta rút tay lại, tránh bị bỏng.', 'em:coffee'],
      ['When are your ears hearing?', 'all the time', ['only at school', 'only in the morning', 'only when you speak'], 'Tai luôn luôn nghe.']
    ] },
    { id: 'tf', name: 'True or false', vi: 'Đúng hay sai', tf: [
      ['We can only feel things with our hands.', false, 'Da ở khắp cơ thể đều cảm nhận được.'],
      ['Hearing uses your ears.', true, 'Hearing là thính giác, dùng tai.'],
      ['A trumpet makes a loud sound.', true, 'Kèn trumpet phát ra âm thanh to.'],
      ['Touch can tell us if something is hot or cold.', true, 'Da cảm nhận được nóng và lạnh.'],
      ['We use our tongue to hear.', false, 'Lưỡi dùng để nếm. Ta nghe bằng tai.'],
      ['With a blindfold on, you cannot hear.', false, 'Khăn bịt mắt chỉ che mắt, tai vẫn nghe được.'],
      ['Glass feels smooth and sandpaper feels rough.', true, 'Kính nhẵn (smooth), giấy nhám thô ráp (rough).'],
      ['A clock ticking is louder than a motorbike.', false, 'Xe máy ồn hơn tiếng đồng hồ.']
    ] },
    { id: 'sound', name: 'Guess the sound', vi: 'Nghe và đoán âm thanh', mc: [
      ['Listen. What makes this sound?', 'clock', ['helicopter', 'telephone', 'bell'], 'Tiếng tích tắc đều đều là đồng hồ.', 'sound:clock'],
      ['Listen. What makes this sound?', 'telephone', ['clock', 'drum', 'helicopter'], 'Tiếng reng từng hồi là điện thoại bàn.', 'sound:phone'],
      ['Listen. What makes this sound?', 'helicopter', ['bell', 'telephone', 'clock'], 'Tiếng phành phạch của cánh quạt trực thăng.', 'sound:heli'],
      ['Listen. What makes this sound?', 'bell', ['drum', 'helicopter', 'clock'], 'Tiếng chuông ngân dài.', 'sound:bell'],
      ['Listen. What makes this sound?', 'drum', ['telephone', 'bell', 'helicopter'], 'Tiếng trống trầm và ngắn.', 'sound:drum'],
      ['Listen to two bells. Which one is louder?', 'the second bell', ['the first bell', 'They are the same.'], 'Tiếng chuông thứ hai to hơn (louder).', 'sound:two']
    ] },
    { id: 'bank', name: 'Complete the sentences', vi: 'Điền từ vào chỗ trống', bank: [
      { s: [['We hear with our ___.', 'ears'], ['We feel with our ___.', 'skin'], ['A motorbike makes a ___ sound.', 'loud'], ['A pin makes a ___ sound.', 'quiet'], ['We have five ___.', 'senses']], extra: ['smooth'] },
      { s: [['Ice feels ___.', 'cold'], ['Sandpaper feels ___.', 'rough'], ['A mirror feels ___.', 'smooth'], ['After rain, the grass feels ___.', 'wet'], ['A ___ covers your eyes.', 'blindfold']], extra: ['loud'] }
    ] },
    { id: 'organ', name: 'Match sense and organ', vi: 'Nối giác quan với cơ quan', sort: [
      { q: 'Put each sense organ with its sense.', bins: ['Sight', 'Hearing', 'Smell', 'Taste', 'Touch'], items: [['eye', 'eyes', 0], ['ear', 'ears', 1], ['nose', 'nose', 2], ['tongue', 'tongue', 3], ['hand', 'skin', 4]], vi: 'Sight: mắt. Hearing: tai. Smell: mũi. Taste: lưỡi. Touch: da.' },
      { q: 'Which sense do you use most to find this out?', bins: ['Hearing', 'Touch'], items: [['bell', 'The bell is ringing.', 0], ['music', 'The song is fast.', 0], ['ice', 'The ice is cold.', 1], ['teddy', 'The teddy is soft.', 1], ['phone', 'Someone is calling.', 0], ['cactus', 'The cactus is sharp.', 1]], vi: 'Nghe được thì dùng hearing. Sờ thấy thì dùng touch.' }
    ] },
    { id: 'sort', name: 'Loud, quiet, rough, smooth', vi: 'Phân loại âm thanh, bề mặt', sort: [
      { q: 'Sort the sounds.', bins: ['Loud sounds', 'Quiet sounds'], items: [['plane', 'plane taking off', 0], ['trumpet', 'trumpet', 0], ['motorbike', 'motorbike', 0], ['clock', 'clock ticking', 1], ['whisper', 'whisper', 1], ['pin', 'pin dropping', 1]], vi: 'Loud là to. Quiet hoặc soft là nhỏ.' },
      { q: 'How does it feel?', bins: ['Rough', 'Smooth'], items: [['pineapple', 'pineapple skin', 0], ['wood', 'tree bark', 0], ['brick', 'brick', 0], ['mirror', 'mirror', 1], ['spoon', 'metal spoon', 1], ['balloon', 'balloon', 1]], vi: 'Rough là thô ráp, smooth là nhẵn.' }
    ] },
    { id: 'order', name: 'Quietest to loudest', vi: 'Sắp xếp thứ tự', order: [
      { q: 'Tap the sounds in order, from the quietest to the loudest.', items: [['pin', 'pin dropping'], ['talk', 'two people talking'], ['motorbike', 'motorbike'], ['plane', 'plane taking off, very close']], vi: 'Kim rơi, nói chuyện, xe máy, máy bay cất cánh.' },
      { q: 'Tap the sounds in order, from the loudest to the quietest.', items: [['siren', 'fire engine siren'], ['talk', 'talking'], ['whisper', 'whisper']], vi: 'Còi xe cứu hỏa to nhất, thì thầm nhỏ nhất.' }
    ] },
    { id: 'opp', name: 'Opposites and odd one out', vi: 'Từ trái nghĩa, khác loại', mc: [
      ['What is the opposite of "rough"?', 'smooth', ['loud', 'hot', 'wet'], 'Rough (nhám) trái nghĩa với smooth (nhẵn).'],
      ['What is the opposite of "loud"?', 'quiet', ['dry', 'rough', 'cold'], 'Loud (to) trái nghĩa với quiet (nhỏ).'],
      ['What is the opposite of "wet"?', 'dry', ['cold', 'smooth', 'quiet'], 'Wet (ướt) trái nghĩa với dry (khô).'],
      ['Which one does not belong?', 'loud', ['hot', 'rough', 'wet'], 'Loud nói về âm thanh, ba từ kia nói về xúc giác.'],
      ['Which one does not belong?', 'pencil', ['ears', 'nose', 'skin'], 'Bút chì không phải cơ quan cảm giác.']
    ] },
    { id: 'write', name: 'Write your answer', vi: 'Xếp thành câu trả lời', write: [
      ['Which body parts do we use to hear and to touch?', ['We hear with', 'our ears', 'and touch with', 'our skin.'], 'Ta nghe và sờ bằng bộ phận nào?', 'em:ear,hand'],
      ['You cannot see, but you hold sandpaper. How do you know what it is?', ['I use touch.', 'My skin feels', 'that it is', 'rough.'], 'Không nhìn thấy, sao con biết đó là giấy nhám?'],
      ['Write one loud sound and one quiet sound.', ['A motorbike', 'is loud,', 'but a clock', 'is quiet.'], 'Viết 1 âm thanh to và 1 âm thanh nhỏ.', 'em:motorbike,clock']
    ] }
  ]
}
];
const EMOJI = { tiger:'1f405',rabbit:'1f407',parrot:'1f99c',duck:'1f986',fish:'1f41f',snake:'1f40d',chicken:'1f413',penguin:'1f427',elephant:'1f418',frog:'1f438',ant:'1f41c',spider:'1f577',ladybird:'1f41e',butterfly:'1f98b',lizard:'1f98e',snail:'1f40c',worm:'1fab1',shark:'1f988',octopus:'1f419',whale:'1f40b',eagle:'1f985',bee:'1f41d',monkey:'1f412',flower:'1f33c',sunflower:'1f33b',tulip:'1f337',rose:'1f339',fern:'1f33f',pine:'1f332',herb:'1fab4',maple:'1f341',leaf:'1f343',ball:'26bd',car:'1f697',balloon:'1f388',girl:'1f467',eye:'1f441',ear:'1f442',nose:'1f443',tongue:'1f445',hand:'270b',ruler:'1f4cf',pizza:'1f355',music:'1f3b5',cake:'1f382',bell:'1f514',ice:'1f9ca',fire:'1f525',teddy:'1f9f8',phone:'260e',cactus:'1f335',plane:'2708',trumpet:'1f3ba',motorbike:'1f3cd',clock:'23f0',whisper:'1f92b',pin:'1f9f7',pineapple:'1f34d',wood:'1fab5',brick:'1f9f1',mirror:'1fa9e',spoon:'1f944',talk:'1f5e3',siren:'1f692',coffee:'2615',feather:'1fab6',lungs:'1fac1',megaphone:'1f4e2',point:'1f446',book:'1f4d6',icecream:'1f366',magnifier:'1f50d',pencil:'270f',seedling:'1f331',dolphin:'1f42c',owl:'1f989',dog:'1f415',cat:'1f408',cow:'1f404',horse:'1f40e',trophy:'1f3c6',star:'2b50',hibiscus:'1f33a',rainbow:'1f308',lemon:'1f34b',soap:'1f9fc',drum:'1f941',abacus:'1f9ee',puzzle:'1f9e9',check:'2705',memo:'1f4dd',headphones:'1f3a7',abc:'1f524',picture:'1f5bc',basket:'1f9fa',numbers:'1f522',cards:'1f5c2',tree:'1f333',wave:'1f30a',bouquet:'1f490',question:'2753' };
const FACES = {
  mia: { skin:'#f3cba6', hair:'#23202a', len:'long', eyes:'#6b3f1d', top:'#e8543a' },
  leo: { skin:'#fbdcc4', hair:'#e9bd4f', len:'short', eyes:'#2f7fd1', top:'#2f8f5b' },
  zoe: { skin:'#8a5534', hair:'#1f1a20', len:'long', eyes:'#3c2415', top:'#f2b632', glasses:1 },
  ken: { skin:'#eec39a', hair:'#7a4a26', len:'short', eyes:'#5a3820', top:'#6a4bc4', glasses:1 },
  ana: { skin:'#c98d5f', hair:'#23202a', len:'bob', eyes:'#3f8f56', top:'#2b8fb8' },
  ben: { skin:'#fde2d0', hair:'#c9502a', len:'short', eyes:'#3f8f56', top:'#17324a', freckles:1 }
};
/* Những từ có hình dễ nhầm với nhau: không cho xuất hiện trong cùng một câu hỏi hình. */
const CLASH = [
  ['trait', 'similar', 'different', 'freckles', 'height', 'age', 'skin tone'],
  ['living thing', 'fur', 'feathers', 'scales', 'habitat', 'in common', 'zookeeper', 'group'],
  ['in common', 'feathers', 'group'], ['sort', 'group'],
  ['sense', 'sense organ', 'hearing', 'touch', 'sight', 'smell', 'taste'],
  ['sense organ', 'hearing', 'touch', 'sight', 'smell', 'taste', 'blindfold'],
  ['hearing', 'loud', 'quiet'], ['touch', 'rough', 'smooth']
];

/* Game hình ảnh, mỗi câu một hình (theo kiểu Science Sorters). groups: [đáp án, [[hình, tên], ...]] */
const PICGAMES = [
  { u: 'u2', id: 'living', name: 'Living or non-living?', vi: 'Có sống hay không?', d: 'Is it alive? Look at each picture.', icon: 'seedling', n: 12, q: 'Is this a living thing or a non-living thing?',
    yes: { 'Living thing': 'It is a living thing.', 'Non-living thing': 'It is a non-living thing.' },
    groups: [['Living thing', ['tiger', 'rabbit', 'parrot', 'fish', 'dog', 'spider', 'snail', 'butterfly', 'sunflower', ['tree', 'tree'], ['pine', 'pine tree']]], ['Non-living thing', [['ball', 'football'], 'car', 'balloon', 'book', 'clock', ['teddy', 'teddy bear'], ['phone', 'telephone'], 'spoon', 'trumpet', 'motorbike']]],
    why: (n, g) => `${n}: ${g === 'Living thing' ? 'là sinh vật sống.' : 'không phải sinh vật sống.'}` },
  { u: 'u2', id: 'legs', name: 'Count the legs', vi: 'Đếm số chân', d: 'How many legs does each animal have?', icon: 'spider', n: 12, q: 'How many legs does this animal have?',
    yes: { 'No legs': 'It has no legs.', '2 legs': 'It has 2 legs.', '4 legs': 'It has 4 legs.', 'More than 4 legs': 'It has more than 4 legs.' },
    groups: [['No legs', ['snail', 'worm', 'snake', 'fish', 'whale', 'shark']], ['2 legs', ['chicken', 'penguin', 'duck', 'owl', 'parrot']], ['4 legs', ['elephant', 'tiger', 'rabbit', 'lizard', 'frog', 'dog', 'cat', 'cow', 'horse']], ['More than 4 legs', ['spider', 'ant', 'bee', 'butterfly', 'ladybird']]],
    why: (n, g) => `${n}: ${{ 'No legs': 'không có chân.', '2 legs': 'có 2 chân.', '4 legs': 'có 4 chân.', 'More than 4 legs': n === 'spider' ? 'có 8 chân.' : 'có 6 chân.' }[g]}` },
  { u: 'u2', id: 'habitat', name: 'Where do I live?', vi: 'Con vật sống ở đâu?', d: 'Find the habitat of each animal.', icon: 'dolphin', n: 12, q: "What is this animal's habitat?",
    yes: { 'In water': 'It lives in water.', 'On land or in the air': 'It lives on land or in the air.' },
    groups: [['In water', ['whale', 'dolphin', 'shark', 'fish', 'octopus']], ['On land or in the air', ['rabbit', 'elephant', 'tiger', 'horse', 'cow', 'eagle', 'bee', 'butterfly', 'parrot']]],
    why: (n, g) => `${n}: sống ${g === 'In water' ? 'dưới nước.' : 'trên cạn hoặc trên không.'}` },
  { u: 'u2', id: 'flowers', name: 'Flower or no flower?', vi: 'Có hoa hay không có hoa?', d: 'Look at the plants. Can you see a flower?', icon: 'tulip', n: 8, q: 'Look at the plant. Which group is it in?',
    yes: { 'With flowers': 'I can see a flower!', 'Without flowers': 'I cannot see a flower.' },
    groups: [['With flowers', ['sunflower', 'tulip', 'rose', 'hibiscus']], ['Without flowers', ['fern', ['pine', 'pine tree'], ['herb', 'leafy plant'], 'seedling']]],
    why: (n, g) => g === 'With flowers' ? 'Trong hình có hoa.' : 'Trong hình chỉ có lá, không có hoa.' },
  { u: 'u3', id: 'loud', name: 'Loud or quiet?', vi: 'To hay nhỏ?', d: 'Look at the picture and think of the sound.', icon: 'megaphone', n: 10, q: 'Is this sound loud or quiet?',
    yes: { Loud: 'It is loud!', Quiet: 'It is quiet.' },
    groups: [['Loud', [['plane', 'plane taking off'], 'trumpet', 'motorbike', ['siren', 'fire engine siren'], 'drum', ['megaphone', 'megaphone']]], ['Quiet', [['whisper', 'whisper'], ['pin', 'pin dropping'], ['clock', 'clock ticking'], ['butterfly', 'butterfly flying'], ['leaf', 'leaf falling'], ['snail', 'snail moving']]]],
    why: (n, g) => `${n}: âm thanh ${g === 'Loud' ? 'to (loud).' : 'nhỏ (quiet).'}` },
  { u: 'u3', id: 'which', name: 'Which sense?', vi: 'Dùng giác quan nào?', d: 'Sight, hearing, smell, taste or touch?', icon: 'eye', n: 10, q: 'Which sense tells you this?',
    yes: { Sight: 'I use my sight.', Hearing: 'I use my hearing.', Smell: 'I use my sense of smell.', Taste: 'I use my sense of taste.', Touch: 'I use my sense of touch.' },
    groups: [['Sight', [['rainbow', 'The rainbow has seven colours.'], ['balloon', 'The balloon is red.']]], ['Hearing', [['bell', 'The bell is ringing.'], ['music', 'The song is slow.'], ['siren', 'The siren is loud.']]], ['Smell', [['rose', 'The rose has a nice scent.'], ['soap', 'The soap has a fresh scent.']]], ['Taste', [['lemon', 'The lemon is sour.'], ['icecream', 'The ice cream is sweet.']]], ['Touch', [['ice', 'The ice is cold.'], ['teddy', 'The teddy bear is soft.'], ['cactus', 'The cactus is sharp.']]]],
    why: (n, g) => `${g} là ${{ Sight: 'thị giác, dùng mắt', Hearing: 'thính giác, dùng tai', Smell: 'khứu giác, dùng mũi', Taste: 'vị giác, dùng lưỡi', Touch: 'xúc giác, dùng da' }[g]}.` }
];
/* Đặc điểm của các bạn trong hình, dùng cho game Similar or different? */
const TRAITS = {
  mia: { 'hair colour': 'black', 'hair length': 'long', 'eye colour': 'brown' }, leo: { 'hair colour': 'blonde', 'hair length': 'short', 'eye colour': 'blue' },
  zoe: { 'hair colour': 'black', 'hair length': 'long', 'eye colour': 'brown' }, ken: { 'hair colour': 'brown', 'hair length': 'short', 'eye colour': 'brown' },
  ana: { 'hair colour': 'black', 'hair length': 'short', 'eye colour': 'green' }, ben: { 'hair colour': 'red', 'hair length': 'short', 'eye colour': 'green' }
};
/* Hình và lời giới thiệu trên ô của từng bài */
const TILE = {
  cards: ['book', 'Look at the picture. Say the word. Flip to check!'], name: ['picture', 'Look at the picture. Choose the word.'], pic: ['magnifier', 'Read the word. Choose its picture.'],
  pmatch: ['puzzle', 'Match each word to its picture.'], mean: ['question', 'Look at the picture. Choose the meaning.'], match: ['pencil', 'Match each word to its meaning.'],
  listen: ['headphones', 'Listen and choose the word.'], spell: ['abc', 'Look, listen and spell the word.'],
  same: ['girl', 'Compare two children.'], finger: ['magnifier', 'Loop, whorl or arch?'], marks: ['abacus', 'Count and read tally marks.'],
  mc: ['check', 'Choose one answer from four.'], tf: ['hand', 'Read the sentence. Is it true?'], face: ['girl', 'Describe the child in the picture.'], pair: ['eye', 'What is similar? What is different?'],
  bank: ['pencil', 'Use the words in the box.'], sort: ['basket', 'Put each picture in the correct group.'], tally: ['numbers', 'Answer questions about a chart.'], write: ['memo', 'Put the words in order to make the answer.'],
  cover: ['tiger', 'Sort by body, legs and habitat.'], plants: ['tree', 'Sort living things and plants.'], venn: ['duck', 'Which animals belong to both groups?'], odd: ['car', 'Find the one that does not belong.'],
  sound: ['ear', 'Listen. What makes the sound?'], organ: ['nose', 'Put each organ with its sense.'], order: ['trumpet', 'Put the sounds in order.'], opp: ['ice', 'Rough and smooth, loud and quiet.']
};
