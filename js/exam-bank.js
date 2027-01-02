/* Written questions. One per line: question|right answer|wrong|wrong|wrong|explanation (optional).
   Keys are planner topic names or subject names. Add more lines any time. */
(function () {
  var B = window.EU_BANK = {};
  function add(key, text) { B[key] = text.trim().split('\n'); }

  /* ---- ICT ---- */
  add('Computer Components, Memory, Input/Output', `
Which is the brain of a computer?|CPU|RAM|Hard disk|Monitor
Which memory is volatile?|RAM|ROM|Hard disk|Flash drive|RAM loses its data when power is off.
Which is the fastest memory?|CPU register|Cache memory|RAM|Hard disk
Which is an input device?|Scanner|Printer|Speaker|Projector
Which is an output device?|Plotter|Keyboard|Mouse|Microphone
1 Kilobyte equals|1024 bytes|1000 bits|1024 bits|512 bytes
Which unit of the CPU does calculations?|ALU|Control Unit|Register|Bus`);
  add('Software, Computer Storage', `
Which is system software?|Operating system|MS Word|Photoshop|A web browser
Which is an open-source operating system?|Linux|Windows|macOS|iOS
Which converts a whole high-level program to machine code at once?|Compiler|Interpreter|Assembler|Loader
Which translates assembly language into machine code?|Assembler|Compiler|Interpreter|Linker
Which is optical storage?|DVD|SSD|RAM|Pen drive
Which is secondary storage?|Hard disk|Cache|RAM|Register
SSD stands for|Solid State Drive|System Storage Disk|Software Storage Device|Serial Static Disk`);
  add('Database Management System', `
A primary key must be|unique and not null|duplicate allowed|always text|optional
A row in a relational table is called a|tuple|attribute|domain|schema
A column in a relational table is called an|attribute|tuple|record|relation
SQL command used to read data|SELECT|INSERT|UPDATE|DELETE
A foreign key refers to|a key in another (or the same) table|the file name|a password|an index of columns only
Which SQL command removes a whole table with its structure?|DROP|DELETE|SELECT|UPDATE
Which is a DBMS?|MySQL|HTML|HTTP|Linux`);
  add('Number System', `
Binary of decimal 10|1010|1001|1100|0110
Decimal value of binary 1111|15|14|16|8
The base of the hexadecimal system|16|8|10|2
Hexadecimal F equals decimal|15|14|16|10
Decimal value of octal 17|15|17|13|14
1 byte equals|8 bits|4 bits|16 bits|2 bits
Binary 1 + 1 =|10|2|11|1`);
  add('Data Communication and Networks', `
LAN stands for|Local Area Network|Large Area Network|Long Access Node|Local Access Number
Which device forwards data between different networks?|Router|Hub|Repeater|Keyboard
Which medium is the fastest for data transfer?|Optical fiber|Coaxial cable|Twisted pair cable|Telephone line
Which protocol is used to send email?|SMTP|FTP|DHCP|SNMP
In which mode can both sides send at the same time?|Full duplex|Simplex|Half duplex|Broadcast
An IPv4 address has|32 bits|16 bits|64 bits|128 bits
DNS is used to|turn domain names into IP addresses|encrypt files|compress images|print documents`);
  add('Programming', `
Which is a low-level language?|Assembly|Python|Java|C#
Which is used to show the steps of a program as a diagram?|Flowchart|Spreadsheet|Compiler|Database
A step-by-step method to solve a problem is an|algorithm|interpreter|object|operator
Who is known as the first computer programmer?|Ada Lovelace|Alan Turing|Bill Gates|Dennis Ritchie
Who developed the C language?|Dennis Ritchie|James Gosling|Guido van Rossum|Bjarne Stroustrup
Which structure repeats a block of code?|Loop|Comment|Variable|Constant
Finding and fixing errors in a program is called|debugging|compiling|booting|formatting`);
  add('Website, Cloud Computing', `
HTML stands for|HyperText Markup Language|High Text Machine Language|Hyper Transfer Mail Language|Home Tool Markup Language
The World Wide Web was invented by|Tim Berners-Lee|Vint Cerf|Steve Jobs|Larry Page
URL stands for|Uniform Resource Locator|Universal Reading Link|Unique Record Line|User Route List
Which is a cloud service model?|SaaS|LAN|BIOS|USB
Which is mainly used to style web pages?|CSS|SQL|SMTP|FTP
HTTPS differs from HTTP because it is|encrypted|wireless|offline|free of cost
Which is a web browser?|Firefox|Windows|Oracle|Linux`);
  add('Malware and Security', `
Which malware spreads by itself across a network?|Worm|Trojan horse|Spyware|Adware
Malware that looks like useful software is a|Trojan horse|Worm|Firewall|Cookie
Malware that locks files and demands money is|ransomware|adware|firmware|shareware
Fake emails that steal passwords are called|phishing|caching|hashing|debugging
A firewall is used to|filter network traffic|cool the CPU|store passwords on paper|speed up printing
Turning readable data into unreadable form is|encryption|compression|defragmentation|formatting
Which is the strongest password?|T7#qL9!vB2x|password123|12345678|abcdef`);
  add('Tech Giants, E-commerce, Social Media, AI', `
The parent company of Google is|Alphabet|Meta|Amazon|Oracle
The parent company of Facebook is|Meta|Alphabet|Microsoft|Apple
Who founded Amazon?|Jeff Bezos|Elon Musk|Mark Zuckerberg|Jack Ma
Who co-founded Microsoft with Paul Allen?|Bill Gates|Steve Jobs|Larry Ellison|Sergey Brin
B2C means|Business to Consumer|Bank to Client|Buyer to Company|Business to Company
AI stands for|Artificial Intelligence|Automated Internet|Applied Information|Advanced Interface
Which is a social media platform for professionals?|LinkedIn|Wikipedia|Gmail|Dropbox`);

  /* ---- English Grammar ---- */
  add('Parts of Speech', `
"She runs quickly." Here "quickly" is a(n)|adverb|adjective|noun|verb
Which word is an abstract noun?|Honesty|Table|River|Dhaka
"The sun rose over the hill." "Over" is a|preposition|conjunction|pronoun|verb
"He is a fast runner." "Fast" is a(n)|adjective|adverb|noun|interjection
"Alas! He is gone." "Alas" is a(n)|interjection|conjunction|adverb|adjective
"I was tired, but I kept working." "But" is a|conjunction|preposition|pronoun|adverb
"Water the plants." "Water" is used as a|verb|noun|adjective|adverb`);
  add('Article, Determiner, Number, Gender', `
He is ___ honest man.|an|a|the|no article|"Honest" begins with a vowel sound.
She reads at ___ university.|a|an|each of|much|"University" begins with a "y" sound.
___ Padma is a great river.|The|A|An|No article
The plural of "criterion" is|criteria|criterions|criterias|criterion
There isn't ___ water in the jug.|much|many|few|several
The feminine of "nephew" is|niece|aunt|cousin|nun
Which is always plural?|Scissors|News|Mathematics|Furniture`);
  add('Preposition', `
He is good ___ mathematics.|at|in|on|with
She is married ___ a doctor.|to|with|by|of
I prefer tea ___ coffee.|to|than|over from|with
He died ___ cholera.|of|from by|with|for
The train arrives ___ 5 p.m.|at|on|in|by of
She has been ill ___ Monday.|since|for|from|during of
We must abide ___ the rules.|by|with|to|on`);
  add('Tense and Conditional Sentence', `
If it rains, we ___ at home.|will stay|stayed|would have stayed|had stayed
If I were you, I ___ it.|would do|will do|do|did
If he had studied, he ___ passed.|would have|will have|would|has
By next June, I ___ here for five years.|will have worked|will work|worked|am working
I wish I ___ a bird.|were|am|will be|have been
She ___ dinner when the phone rang.|was cooking|is cooking|cooks|has cooked
The earth ___ round the sun.|moves|is moved by|moved|had moved`);
  add('Voice', `
Passive of "He writes a letter."|A letter is written by him.|A letter was written by him.|A letter is being written by him.|A letter has been written by him.
Passive of "They were building a house."|A house was being built by them.|A house is being built by them.|A house had been built by them.|A house was built by them.
Passive of "Open the door."|Let the door be opened.|Let the door open by you.|The door is opened.|The door was opened.
Passive of "I know him."|He is known to me.|He is known by me.|He was known to me.|He has known me.
Passive of "Who broke the glass?"|By whom was the glass broken?|Who was broken the glass?|By whom is the glass broken?|Whom did the glass break?
Active of "The work has been done by her."|She has done the work.|She had done the work.|She did the work.|She does the work.`);
  add('Phrase and Clause', `
A clause must have|a subject and a finite verb|only a noun|only a preposition|two objects
"in the morning" is a|phrase|independent clause|sentence|dependent clause
In "I know that he is honest", "that he is honest" is a|noun clause|adjective clause|adverb clause|phrase
In "The man who came is my uncle", "who came" is a(n)|adjective clause|noun clause|adverb clause|principal clause
In "Wait here until I return", "until I return" is a(n)|adverb clause|noun clause|adjective clause|phrase
"At the eleventh hour" means|at the last moment|at eleven o'clock|very early|never`);
  add('Sentence and Transformation', `
"Please help me." is a(n)|imperative sentence|interrogative sentence|exclamatory sentence|optative sentence
"May you live long." is a(n)|optative sentence|assertive sentence|imperative sentence|interrogative sentence
Simple form of "He is so weak that he cannot walk."|He is too weak to walk.|He is very weak and cannot walk.|Though weak, he walks.|He is weak enough to walk.
Negative of "Only Rahim can do it."|None but Rahim can do it.|Rahim cannot do it.|Nothing but Rahim can do it.|No Rahim can do it.
A sentence with one principal and one or more subordinate clauses is|complex|simple|compound|exclamatory
"He came and saw me." is a|compound sentence|simple sentence|complex sentence|optative sentence`);
  add('Subject-Verb Agreement', `
Each of the boys ___ a prize.|has got|have got|are getting|were given to
Neither he nor his friends ___ present.|were|was|is|has been
The number of students ___ increasing.|is|are|were|have been
A number of students ___ absent.|are|is|was|has been
Bread and butter ___ my breakfast.|is|are|were|have been
One of my friends ___ in Dhaka.|lives|live|are living|have lived`);
  add('Narration', `
He said, "I am ill." (indirect)|He said that he was ill.|He said that I am ill.|He says that he was ill.|He told that he is ill.
She said to me, "Where do you live?"|She asked me where I lived.|She asked me where did I live.|She told me where I live.|She asked me where do you live.
He said to me, "Sit down."|He told me to sit down.|He said me sit down.|He asked that I sat down.|He told me sit down.
In indirect speech "tomorrow" usually becomes|the next day|the previous day|that day|yesterday
In indirect speech "now" usually becomes|then|here|ago|thus
Teacher said, "The sun rises in the east."|The teacher said that the sun rises in the east.|The teacher said that the sun had risen in the east.|The teacher told the sun rose in the east.|The teacher asked if the sun rises in the east.`);
  add('Change of Degree, Tag Question', `
He is honest, ___?|isn't he|is he|doesn't he|wasn't he
Let's go out, ___?|shall we|will you|don't we|are we
She rarely comes here, ___?|does she|doesn't she|is she|isn't she
I am late, ___?|aren't I|amn't I not|isn't I|don't I
Comparative of "Iron is the most useful metal."|Iron is more useful than any other metal.|Iron is more useful than any metal.|No other metal is useful like iron.|Iron is useful than other metals.
The superlative of "bad" is|worst|baddest|worse|most bad`);
  add('Right Forms of Verb', `
He made me ___.|laugh|to laugh|laughing|laughed
I look forward to ___ you.|seeing|see|saw|seen
It is high time we ___ home.|went|go|will go|have gone
She has been ___ since morning.|reading|read|reads|to read
Would you mind ___ the window?|opening|to open|open|opened
No sooner had he arrived ___ it began to rain.|than|when|then|while`);
  add('Correction and Pin Point Error', `
Choose the correct sentence.|He is senior to me.|He is senior than me.|He is more senior to me.|He is senior from me.
Choose the correct sentence.|The furniture is new.|The furnitures are new.|The furniture are new.|The furnitures is new.
Choose the correct sentence.|I have been living here for two years.|I am living here since two years.|I live here since two years.|I have been living here since two years.
Choose the correct sentence.|He discussed the matter.|He discussed about the matter.|He discussed on the matter.|He discussed over about the matter.
Choose the correct sentence.|Hardly had I left when it rained.|Hardly I had left than it rained.|Hardly had I left than it rained.|Hardly I left when it had rained.
Choose the correct sentence.|Between you and me, he is wrong.|Between you and I, he is wrong.|Among you and I, he is wrong.|Between you and myself and I, he is wrong.`);

  /* ---- Finance and Banking ---- */
  add('Basics of Finance', `
Money today is worth more than the same money later. This idea is|time value of money|double entry|liquidity trap|break-even
Liquidity means|how easily an asset becomes cash|total profit|total debt|tax rate
Higher expected return usually comes with|higher risk|no risk|lower risk|fixed cost
Diversification mainly reduces|unsystematic risk|systematic risk|inflation|tax
The Rule of 72 estimates|years needed to double money|tax payable|loan instalment|inflation rate only
Which is an asset?|Cash in hand|Bank loan taken|Accounts payable|Unpaid salary`);
  add('Financial Instruments and Markets', `
The market for short-term funds (up to one year) is the|money market|capital market|commodity market|labour market
New securities are first sold in the|primary market|secondary market|spot market|forex market
A shareholder is a company's|owner|creditor|auditor|debtor
A bondholder is the issuer's|creditor|owner|director|agent
Which is a money market instrument?|Treasury bill|Equity share|20-year bond|Preference share
The main stock exchange in Dhaka is|DSE|CSE|BSEC|IDRA`);
  add('Currency and Banking', `
The currency of Bangladesh is|Taka|Rupee|Rupiah|Dinar
Who issues the Taka 2 note in Bangladesh?|Government (Ministry of Finance)|Sonali Bank|BSEC|Dhaka Stock Exchange
A sustained rise in the general price level is|inflation|deflation|devaluation|recession
Lowering a currency's value under a fixed rate by authority is|devaluation|appreciation|revaluation|deflation
KYC stands for|Know Your Customer|Keep Your Cash|Know Your Credit|Key Yield Curve
Which account usually pays no interest and allows many transactions?|Current account|Savings account|Fixed deposit|DPS`);
  add('Commercial Banks', `
The main business of a commercial bank is|taking deposits and lending|printing notes|making the national budget|running the stock exchange
The largest state-owned commercial bank of Bangladesh is|Sonali Bank|Bangladesh Bank|BRAC Bank|City Bank
A bank's main income usually comes from|interest on loans|note printing|import duty|income tax
A letter of credit is mainly used in|international trade|salary payment|land registration|tax filing
NPL means|Non-Performing Loan|Net Profit Limit|New Payment Link|National Price List
A cheque is drawn by the|account holder|central bank|payee only|auditor`);
  add('Central Bank', `
The central bank of Bangladesh is|Bangladesh Bank|Sonali Bank|Agrani Bank|Janata Bank
Bangladesh Bank was established by the Bangladesh Bank Order of|1972|1971|1975|1991
The central bank is called the|lender of last resort|retail lender|share broker|insurer of homes
To control inflation a central bank usually|raises the policy rate|cuts the policy rate|lowers reserve requirements|buys more securities
CRR stands for|Cash Reserve Ratio|Credit Risk Rate|Current Revenue Ratio|Cash Return Rate
Selling government securities by the central bank|reduces money supply|increases money supply|has no purpose|raises export duty`);
  add('Miscellaneous', `
bKash is a|mobile financial service|stock exchange|insurance regulator|central bank
The capital market regulator of Bangladesh is|BSEC|IDRA|BTRC|NBR
The insurance regulator of Bangladesh is|IDRA|BSEC|MRA|NBR
The revenue authority of Bangladesh is|NBR|BIDA|BSTI|BPSC
MRA regulates|microfinance institutions|mobile operators|medicine prices|motor roads`);

  /* ---- subject-wide banks ---- */
  add('Bangla Grammar', `
"বিদ্যালয়" এর সন্ধি বিচ্ছেদ|বিদ্যা + আলয়|বিদ্য + আলয়|বিদ্যা + লয়|বিদ + আলয়
"সূর্যোদয়" এর সন্ধি বিচ্ছেদ|সূর্য + উদয়|সূর্যো + দয়|সূর্য + ওদয়|সূর + উদয়
বাংলা বর্ণমালায় মোট বর্ণ কয়টি?|৫০টি|৪৯টি|৩৯টি|১১টি
বাংলা বর্ণমালায় স্বরবর্ণ কয়টি?|১১টি|৭টি|৩৯টি|১০টি
"সিংহাসন" কোন সমাস?|মধ্যপদলোপী কর্মধারয়|দ্বন্দ্ব|দ্বিগু|অব্যয়ীভাব
"ভাই-বোন" কোন সমাস?|দ্বন্দ্ব|বহুব্রীহি|দ্বিগু|তৎপুরুষ
"ত্রিফলা" কোন সমাস?|দ্বিগু|দ্বন্দ্ব|অব্যয়ীভাব|কর্মধারয়
বাংলা ভাষায় পদ কত প্রকার? (প্রচলিত ব্যাকরণ)|৫|৪|৬|৮
"অগ্নি" এর সমার্থক শব্দ|অনল|অনিল|সলিল|অবনী
"আকাশ" এর সমার্থক শব্দ|গগন|পবন|ভুবন|তটিনী
"অনুরাগ" এর বিপরীত শব্দ|বিরাগ|রাগ|অনুগ্রহ|প্রীতি
"যা পূর্বে কখনো ঘটেনি" এক কথায়|অভূতপূর্ব|অদৃষ্টপূর্ব|অশ্রুতপূর্ব|অপূর্ব
"অমাবস্যার চাঁদ" অর্থ|দুর্লভ বস্তু|অন্ধকার রাত|উজ্জ্বল ভবিষ্যৎ|অশুভ লক্ষণ
"গোড়ায় গলদ" অর্থ|শুরুতেই ভুল|শেষে লাভ|গোপন কথা|অতি চালাকি
শুদ্ধ বানান কোনটি?|মুমূর্ষু|মুমুর্ষু|মূমূর্ষু|মুমূর্ষূ
শুদ্ধ বানান কোনটি?|শ্রদ্ধাঞ্জলি|শ্রদ্ধাঞ্জলী|শ্রদ্ধান্জলি|শ্রদ্ধাঞ্জ্বলি
"প্র, পরা, অপ" কোন উপসর্গ?|সংস্কৃত (তৎসম)|খাঁটি বাংলা|ফারসি|আরবি`);
  add('Bangla Literature', `
বাংলা সাহিত্যের প্রাচীনতম নিদর্শন|চর্যাপদ|শ্রীকৃষ্ণকীর্তন|মেঘনাদবধ কাব্য|গীতাঞ্জলি
চর্যাপদ কোথা থেকে আবিষ্কৃত হয়?|নেপালের রাজদরবার গ্রন্থাগার|বাঁকুড়ার গোয়ালঘর|ঢাকা বিশ্ববিদ্যালয়|এশিয়াটিক সোসাইটি, লন্ডন
চর্যাপদ আবিষ্কার করেন|হরপ্রসাদ শাস্ত্রী|মুহম্মদ শহীদুল্লাহ|দীনেশচন্দ্র সেন|সুকুমার সেন
শ্রীকৃষ্ণকীর্তন কাব্যের রচয়িতা|বড়ু চণ্ডীদাস|বিদ্যাপতি|জ্ঞানদাস|আলাওল
"পদ্মাবতী" কাব্যের কবি|আলাওল|দৌলত কাজী|ভারতচন্দ্র|মুকুন্দরাম
"মেঘনাদবধ কাব্য" কার রচনা?|মাইকেল মধুসূদন দত্ত|হেমচন্দ্র|নবীনচন্দ্র সেন|রবীন্দ্রনাথ ঠাকুর
"দুর্গেশনন্দিনী" উপন্যাসের রচয়িতা|বঙ্কিমচন্দ্র চট্টোপাধ্যায়|শরৎচন্দ্র|বিদ্যাসাগর|প্যারীচাঁদ মিত্র
"বিষাদ সিন্ধু" কার রচনা?|মীর মশাররফ হোসেন|কায়কোবাদ|ইসমাইল হোসেন সিরাজী|মোজাম্মেল হক
রবীন্দ্রনাথ নোবেল পুরস্কার পান|১৯১৩ সালে|১৯১১ সালে|১৯২১ সালে|১৯৪১ সালে
"অগ্নিবীণা" কার কাব্যগ্রন্থ?|কাজী নজরুল ইসলাম|জীবনানন্দ দাশ|জসীমউদ্‌দীন|ফররুখ আহমদ
"বনলতা সেন" কার রচনা?|জীবনানন্দ দাশ|বুদ্ধদেব বসু|অমিয় চক্রবর্তী|বিষ্ণু দে
"নকশী কাঁথার মাঠ" কার রচনা?|জসীমউদ্‌দীন|বন্দে আলী মিয়া|আহসান হাবীব|শামসুর রাহমান
"সুলতানার স্বপ্ন" কার রচনা?|বেগম রোকেয়া|সুফিয়া কামাল|স্বর্ণকুমারী দেবী|নূরজাহান বেগম
"কবর" নাটকের রচয়িতা|মুনীর চৌধুরী|সৈয়দ ওয়ালীউল্লাহ|সিকান্‌দার আবু জাফর|আসকার ইবনে শাইখ`);
  add('English Literature', `
Who wrote "Hamlet"?|William Shakespeare|Christopher Marlowe|Ben Jonson|John Milton
Who wrote "Paradise Lost"?|John Milton|John Keats|Alexander Pope|William Blake
Who is called the father of English poetry?|Geoffrey Chaucer|Edmund Spenser|William Wordsworth|Thomas Gray
Who wrote "Pride and Prejudice"?|Jane Austen|Charlotte Brontë|George Eliot|Emily Brontë
Who wrote "Oliver Twist"?|Charles Dickens|Thomas Hardy|Mark Twain|H. G. Wells
"Ode to a Nightingale" is by|John Keats|P. B. Shelley|Lord Byron|S. T. Coleridge
The Romantic Age is often dated from the publication of|Lyrical Ballads|The Waste Land|Utopia|The Canterbury Tales
Who wrote "The Waste Land"?|T. S. Eliot|W. B. Yeats|W. H. Auden|Ezra Pound
Who wrote "Animal Farm"?|George Orwell|Aldous Huxley|Rudyard Kipling|E. M. Forster
Who wrote "The Old Man and the Sea"?|Ernest Hemingway|John Steinbeck|William Faulkner|Herman Melville
Who wrote "Utopia"?|Thomas More|Francis Bacon|Thomas Hobbes|John Locke
A poem of fourteen lines is a|sonnet|ballad|elegy|ode`);
  add('General Knowledge', `
The headquarters of the United Nations is in|New York|Geneva|Vienna|Paris
Bangladesh became a UN member in|1974|1972|1971|1975
The headquarters of SAARC is in|Kathmandu|Dhaka|New Delhi|Colombo
The headquarters of the IMF is in|Washington, D.C.|London|Geneva|Tokyo
The largest continent is|Asia|Africa|Europe|North America
The longest river usually cited is the|Nile|Ganges|Danube|Volga
Victory Day of Bangladesh|16 December|26 March|21 February|17 April
The Mujibnagar government took oath on|17 April 1971|10 April 1971|26 March 1971|7 March 1971
The main gas of the atmosphere is|Nitrogen|Oxygen|Carbon dioxide|Argon
The largest mangrove forest in Bangladesh is|the Sundarbans|Lawachara|Madhupur|Himchari
Which vitamin is made in the skin in sunlight?|Vitamin D|Vitamin C|Vitamin A|Vitamin K
The main export sector of Bangladesh is|ready-made garments|jute|tea|leather`);
})();
