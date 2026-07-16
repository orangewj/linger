# 补充上海小学四年级上册(沪教新版)词汇 + 教材通用词汇 + 课堂常用词汇
import json

with open("data/words.json", "r") as f:
    existing = json.load(f)

new_words = {

    # ===== 沪教4年级上 · 能力与运动 (Module 2) =====
    "can":       {"ipa": "kæn",         "phonemes": ["k","ae","n"],                              "syllables": ["can"],             "stress": [0], "cn": "能",       "emoji": "💪"},
    "climb":     {"ipa": "klaɪm",       "phonemes": ["k","l","ai","m"],                          "syllables": ["climb"],           "stress": [0], "cn": "爬",       "emoji": "🧗"},
    "hop":       {"ipa": "hɒp",         "phonemes": ["h","o_short","p"],                         "syllables": ["hop"],             "stress": [0], "cn": "单脚跳",   "emoji": "🐰"},
    "skip":      {"ipa": "skɪp",        "phonemes": ["s","k","i_short","p"],                      "syllables": ["skip"],            "stress": [0], "cn": "跳绳",     "emoji": "🏃"},
    "throw":     {"ipa": "θrəʊ",        "phonemes": ["th_unv","r","ou"],                          "syllables": ["throw"],           "stress": [0], "cn": "扔",       "emoji": "🤾"},
    "catch":     {"ipa": "kætʃ",        "phonemes": ["k","ae","ch"],                              "syllables": ["catch"],           "stress": [0], "cn": "接住",     "emoji": "🤲"},
    "kick":      {"ipa": "kɪk",         "phonemes": ["k","i_short","k"],                          "syllables": ["kick"],            "stress": [0], "cn": "踢",       "emoji": "🦶"},
    "fast":      {"ipa": "fɑːst",       "phonemes": ["f","a_long","s","t"],                       "syllables": ["fast"],            "stress": [0], "cn": "快地",     "emoji": "⚡"},
    "high":      {"ipa": "haɪ",         "phonemes": ["h","ai"],                                   "syllables": ["high"],            "stress": [0], "cn": "高地",     "emoji": "⬆️"},
    "well":      {"ipa": "wel",         "phonemes": ["w","e","l"],                                 "syllables": ["well"],            "stress": [0], "cn": "好地",     "emoji": "👍"},
    "football":  {"ipa": "ˈfʊtbɔːl",    "phonemes": ["f","u_short","t","b","o_long","l"],          "syllables": ["foot","ball"],     "stress": [0], "cn": "足球",     "emoji": "⚽"},
    "basketball":{"ipa": "ˈbɑːskɪtbɔːl","phonemes": ["b","a_long","s","k","i_short","t","b","o_long","l"], "syllables": ["bas","ket","ball"], "stress": [0], "cn": "篮球", "emoji": "🏀"},
    "sport":     {"ipa": "spɔːt",       "phonemes": ["s","p","o_long","t"],                        "syllables": ["sport"],           "stress": [0], "cn": "运动",     "emoji": "🏅"},
    "star":      {"ipa": "stɑː",        "phonemes": ["s","t","a_long"],                            "syllables": ["star"],            "stress": [0], "cn": "明星",     "emoji": "⭐"},
    "club":      {"ipa": "klʌb",        "phonemes": ["k","l","schwa","b"],                         "syllables": ["club"],            "stress": [0], "cn": "俱乐部",   "emoji": "🏠"},

    # ===== 沪教4年级上 · 学校与场所 (Module 1 & 3) =====
    "playground":{"ipa": "ˈpleɪɡraʊnd", "phonemes": ["p","l","ei","g","r","au","n","d"],          "syllables": ["play","ground"],   "stress": [0], "cn": "操场",     "emoji": "🏃"},
    "library":   {"ipa": "ˈlaɪbrəri",   "phonemes": ["l","ai","b","r","schwa_weak","i_short"],     "syllables": ["li","bra","ry"],   "stress": [0], "cn": "图书馆",   "emoji": "📚"},
    "toilet":    {"ipa": "ˈtɔɪlɪt",     "phonemes": ["t","oi","l","i_short","t"],                  "syllables": ["toi","let"],       "stress": [0], "cn": "厕所",     "emoji": "🚻"},
    "office":    {"ipa": "ˈɒfɪs",       "phonemes": ["o_short","f","i_short","s"],                  "syllables": ["of","fice"],       "stress": [0], "cn": "办公室",   "emoji": "🏢"},
    "museum":    {"ipa": "mjuːˈziːəm",  "phonemes": ["m","j","u_long","z","i_long","schwa_weak","m"], "syllables": ["mu","se","um"], "stress": [1], "cn": "博物馆",   "emoji": "🏛️"},
    "cinema":    {"ipa": "ˈsɪnəmə",     "phonemes": ["s","i_short","n","schwa_weak","m","schwa_weak"], "syllables": ["ci","ne","ma"], "stress": [0], "cn": "电影院",   "emoji": "🎬"},
    "hospital":  {"ipa": "ˈhɒspɪtl",    "phonemes": ["h","o_short","s","p","i_short","t","l"],       "syllables": ["hos","pi","tal"],  "stress": [0], "cn": "医院",     "emoji": "🏥"},
    "restaurant":{"ipa": "ˈrestrɒnt",   "phonemes": ["r","e","s","t","r","o_short","n","t"],       "syllables": ["res","tau","rant"],  "stress": [0], "cn": "餐厅",     "emoji": "🍽️"},
    "police station":{"ipa": "pəˈliːs ˈsteɪʃən","phonemes": ["p","schwa_weak","l","i_long","s","s","t","ei","sh","schwa_weak","n"], "syllables": ["po","lice","sta","tion"], "stress": [1], "cn": "警察局", "emoji": "🚔"},
    "post office":  {"ipa": "pəʊst ˈɒfɪs","phonemes": ["p","ou","s","t","o_short","f","i_short","s"], "syllables": ["post","of","fice"], "stress": [1], "cn": "邮局",    "emoji": "🏤"},
    "bookshop":  {"ipa": "ˈbʊkʃɒp",     "phonemes": ["b","u_short","k","sh","o_short","p"],        "syllables": ["book","shop"],     "stress": [0], "cn": "书店",     "emoji": "📚"},

    # ===== 沪教4年级上 · 学科 =====
    "Chinese":   {"ipa": "tʃaɪˈniːz",   "phonemes": ["ch","ai","n","i_long","z"],                 "syllables": ["Chi","nese"],      "stress": [1], "cn": "语文",     "emoji": "🇨🇳"},
    "Maths":     {"ipa": "mæθs",        "phonemes": ["m","ae","th_unv","s"],                        "syllables": ["Maths"],           "stress": [0], "cn": "数学",     "emoji": "🔢"},
    "English":   {"ipa": "ˈɪŋɡlɪʃ",     "phonemes": ["i_short","ng","g","l","i_short","sh"],        "syllables": ["Eng","lish"],      "stress": [0], "cn": "英语",     "emoji": "🔤"},
    "Music":     {"ipa": "ˈmjuːzɪk",    "phonemes": ["m","j","u_long","z","i_short","k"],           "syllables": ["Mu","sic"],        "stress": [0], "cn": "音乐",     "emoji": "🎵"},
    "PE":        {"ipa": "piː iː",      "phonemes": ["p","i_long","i_long"],                         "syllables": ["P","E"],           "stress": [0], "cn": "体育",     "emoji": "🏃"},
    "Science":   {"ipa": "ˈsaɪəns",     "phonemes": ["s","ai","schwa_weak","n","s"],                 "syllables": ["Sci","ence"],      "stress": [0], "cn": "科学",     "emoji": "🔬"},
    "subject":   {"ipa": "ˈsʌbdʒɪkt",   "phonemes": ["s","schwa","b","j_dz","i_short","k","t"],     "syllables": ["sub","ject"],      "stress": [0], "cn": "科目",     "emoji": "📖"},
    "favourite": {"ipa": "ˈfeɪvərɪt",   "phonemes": ["f","ei","v","schwa_weak","r","i_short","t"],   "syllables": ["fou","rite"],      "stress": [0], "cn": "最喜欢的", "emoji": "❤️"},

    # ===== 沪教4年级上 · 感受与状态 =====
    "happy":     {"ipa": "ˈhæpi",       "phonemes": ["h","ae","p","i_short"],                       "syllables": ["hap","py"],        "stress": [0], "cn": "开心的",   "emoji": "😊"},
    "tired":     {"ipa": "ˈtaɪəd",      "phonemes": ["t","ai","schwa_weak","d"],                     "syllables": ["ti","red"],        "stress": [0], "cn": "累的",     "emoji": "😴"},
    "hungry":    {"ipa": "ˈhʌŋɡri",     "phonemes": ["h","schwa","ng","g","r","i_short"],            "syllables": ["hun","gry"],       "stress": [0], "cn": "饿的",     "emoji": "🍔"},
    "thirsty":   {"ipa": "ˈθɜːsti",     "phonemes": ["th_unv","er_long","s","t","i_short"],          "syllables": ["thirs","ty"],      "stress": [0], "cn": "渴的",     "emoji": "💧"},
    "afraid":    {"ipa": "əˈfreɪd",     "phonemes": ["schwa_weak","f","r","ei","d"],                 "syllables": ["a","fraid"],       "stress": [1], "cn": "害怕的",   "emoji": "😨"},
    "angry":     {"ipa": "ˈæŋɡri",      "phonemes": ["ae","ng","g","r","i_short"],                   "syllables": ["an","gry"],        "stress": [0], "cn": "生气的",   "emoji": "😠"},
    "full":      {"ipa": "fʊl",         "phonemes": ["f","u_short","l"],                              "syllables": ["full"],            "stress": [0], "cn": "饱的",     "emoji": "😋"},
    "sick":      {"ipa": "sɪk",         "phonemes": ["s","i_short","k"],                              "syllables": ["sick"],            "stress": [0], "cn": "生病的",   "emoji": "🤒"},
    "busy":      {"ipa": "ˈbɪzi",       "phonemes": ["b","i_short","z","i_short"],                    "syllables": ["bu","sy"],         "stress": [0], "cn": "忙的",     "emoji": "🐝"},
    "bored":     {"ipa": "bɔːd",        "phonemes": ["b","o_long","d"],                               "syllables": ["bored"],           "stress": [0], "cn": "无聊的",   "emoji": "😑"},

    # ===== 沪教4年级上 · 天气与自然 =====
    "weather":   {"ipa": "ˈweðə",       "phonemes": ["w","e","th_v","schwa_weak"],                   "syllables": ["wea","ther"],      "stress": [0], "cn": "天气",     "emoji": "🌤️"},
    "sunny":     {"ipa": "ˈsʌni",       "phonemes": ["s","schwa","n","i_short"],                      "syllables": ["sun","ny"],        "stress": [0], "cn": "晴朗的",   "emoji": "☀️"},
    "rainy":     {"ipa": "ˈreɪni",      "phonemes": ["r","ei","n","i_short"],                         "syllables": ["rai","ny"],        "stress": [0], "cn": "下雨的",   "emoji": "🌧️"},
    "windy":     {"ipa": "ˈwɪndi",      "phonemes": ["w","i_short","n","d","i_short"],                "syllables": ["win","dy"],        "stress": [0], "cn": "有风的",   "emoji": "💨"},
    "cloudy":    {"ipa": "ˈklaʊdi",     "phonemes": ["k","l","au","d","i_short"],                     "syllables": ["clou","dy"],       "stress": [0], "cn": "多云的",   "emoji": "☁️"},
    "hot":       {"ipa": "hɒt",         "phonemes": ["h","o_short","t"],                              "syllables": ["hot"],             "stress": [0], "cn": "热的",     "emoji": "🔥"},
    "cold":      {"ipa": "kəʊld",       "phonemes": ["k","ou","l","d"],                               "syllables": ["cold"],            "stress": [0], "cn": "冷的",     "emoji": "🥶"},
    "warm":      {"ipa": "wɔːm",        "phonemes": ["w","o_long","m"],                               "syllables": ["warm"],            "stress": [0], "cn": "温暖的",   "emoji": "🌡️"},
    "cool":      {"ipa": "kuːl",        "phonemes": ["k","u_long","l"],                               "syllables": ["cool"],            "stress": [0], "cn": "凉爽的",   "emoji": "🍃"},
    "foggy":     {"ipa": "ˈfɒɡi",       "phonemes": ["f","o_short","g","i_short"],                    "syllables": ["fog","gy"],        "stress": [0], "cn": "有雾的",   "emoji": "🌫️"},
    "snowy":     {"ipa": "ˈsnəʊi",      "phonemes": ["s","n","ou","i_short"],                         "syllables": ["sno","wy"],        "stress": [0], "cn": "下雪的",   "emoji": "❄️"},
    "leaf":      {"ipa": "liːf",        "phonemes": ["l","i_long","f"],                               "syllables": ["leaf"],            "stress": [0], "cn": "树叶",     "emoji": "🍃"},
    "plant":     {"ipa": "plɑːnt",      "phonemes": ["p","l","a_long","n","t"],                       "syllables": ["plant"],           "stress": [0], "cn": "植物",     "emoji": "🌱"},
    "seed":      {"ipa": "siːd",        "phonemes": ["s","i_long","d"],                               "syllables": ["seed"],            "stress": [0], "cn": "种子",     "emoji": "🌰"},
    "root":      {"ipa": "ruːt",        "phonemes": ["r","u_long","t"],                               "syllables": ["root"],            "stress": [0], "cn": "根",       "emoji": "🌿"},
    "shadow":    {"ipa": "ˈʃædəʊ",      "phonemes": ["sh","ae","d","ou"],                             "syllables": ["sha","dow"],       "stress": [0], "cn": "影子",     "emoji": "👤"},

    # ===== 沪教4年级上 · 时间与日常 =====
    "o'clock":   {"ipa": "əˈklɒk",      "phonemes": ["schwa_weak","k","l","o_short","k"],            "syllables": ["o","clock"],       "stress": [1], "cn": "…点钟",    "emoji": "🕐"},
    "half":      {"ipa": "hɑːf",        "phonemes": ["h","a_long","f"],                               "syllables": ["half"],            "stress": [0], "cn": "半",       "emoji": "⏰"},
    "past":      {"ipa": "pɑːst",       "phonemes": ["p","a_long","s","t"],                           "syllables": ["past"],            "stress": [0], "cn": "过(时间)", "emoji": "⏰"},
    "quarter":   {"ipa": "ˈkwɔːtə",     "phonemes": ["k","w","o_long","t","schwa_weak"],              "syllables": ["quar","ter"],      "stress": [0], "cn": "一刻钟",   "emoji": "⏰"},
    "Monday":    {"ipa": "ˈmʌndeɪ",      "phonemes": ["m","schwa","n","d","ei"],                      "syllables": ["Mon","day"],       "stress": [0], "cn": "星期一",   "emoji": "📅"},
    "Tuesday":   {"ipa": "ˈtjuːzdeɪ",    "phonemes": ["t","j","u_long","z","d","ei"],                  "syllables": ["Tues","day"],      "stress": [0], "cn": "星期二",   "emoji": "📅"},
    "Wednesday": {"ipa": "ˈwenzdeɪ",    "phonemes": ["w","e","n","z","d","ei"],                       "syllables": ["Wednes","day"],    "stress": [0], "cn": "星期三",   "emoji": "📅"},
    "Thursday":  {"ipa": "ˈθɜːzdeɪ",    "phonemes": ["th_unv","er_long","z","d","ei"],                "syllables": ["Thurs","day"],     "stress": [0], "cn": "星期四",   "emoji": "📅"},
    "Friday":    {"ipa": "ˈfraɪdeɪ",     "phonemes": ["f","r","ai","d","ei"],                          "syllables": ["Fri","day"],       "stress": [0], "cn": "星期五",   "emoji": "📅"},
    "Saturday":  {"ipa": "ˈsætədeɪ",    "phonemes": ["s","ae","t","schwa_weak","d","ei"],             "syllables": ["Sa","tur","day"],  "stress": [0], "cn": "星期六",   "emoji": "📅"},
    "Sunday":    {"ipa": "ˈsʌndeɪ",      "phonemes": ["s","schwa","n","d","ei"],                      "syllables": ["Sun","day"],       "stress": [0], "cn": "星期日",   "emoji": "📅"},
    "always":    {"ipa": "ˈɔːlweɪz",    "phonemes": ["o_long","l","w","ei","z"],                      "syllables": ["al","ways"],       "stress": [0], "cn": "总是",     "emoji": "♾️"},
    "sometimes": {"ipa": "ˈsʌmtaɪmz",   "phonemes": ["s","schwa","m","t","ai","m","z"],               "syllables": ["some","times"],    "stress": [0], "cn": "有时",     "emoji": "🔀"},
    "often":     {"ipa": "ˈɒfn",        "phonemes": ["o_short","f","n"],                              "syllables": ["of","ten"],        "stress": [0], "cn": "经常",     "emoji": "🔄"},
    "never":     {"ipa": "ˈnevə",       "phonemes": ["n","e","v","schwa_weak"],                       "syllables": ["ne","ver"],        "stress": [0], "cn": "从不",     "emoji": "🚫"},
    "early":     {"ipa": "ˈɜːli",       "phonemes": ["er_long","l","i_short"],                        "syllables": ["ear","ly"],        "stress": [0], "cn": "早地",     "emoji": "🌅"},
    "afternoon": {"ipa": "ˌɑːftəˈnuːn", "phonemes": ["a_long","f","t","schwa_weak","n","u_long","n"], "syllables": ["af","ter","noon"], "stress": [2], "cn": "下午",     "emoji": "🌇"},
    "evening":   {"ipa": "ˈiːvnɪŋ",     "phonemes": ["i_long","v","i_short","ng"],                    "syllables": ["eve","ning"],      "stress": [0], "cn": "傍晚",     "emoji": "🌆"},

    # ===== 沪教4年级上 · 职业 =====
    "doctor":    {"ipa": "ˈdɒktə",      "phonemes": ["d","o_short","k","t","schwa_weak"],             "syllables": ["doc","tor"],       "stress": [0], "cn": "医生",     "emoji": "👨‍⚕️"},
    "fireman":   {"ipa": "ˈfaɪəmən",    "phonemes": ["f","ai","schwa_weak","m","schwa_weak","n"],     "syllables": ["fire","man"],      "stress": [0], "cn": "消防员",   "emoji": "👨‍🚒"},
    "policeman": {"ipa": "pəˈliːsmən",  "phonemes": ["p","schwa_weak","l","i_long","s","m","schwa_weak","n"], "syllables": ["po","lice","man"], "stress": [1], "cn": "警察",   "emoji": "👮"},
    "driver":    {"ipa": "ˈdraɪvə",      "phonemes": ["dr","ai","v","schwa_weak"],                    "syllables": ["dri","ver"],       "stress": [0], "cn": "司机",     "emoji": "🚗"},
    "farmer":    {"ipa": "ˈfɑːmə",      "phonemes": ["f","a_long","m","schwa_weak"],                  "syllables": ["far","mer"],       "stress": [0], "cn": "农民",     "emoji": "👨‍🌾"},
    "cook":      {"ipa": "kʊk",         "phonemes": ["k","u_short","k"],                              "syllables": ["cook"],            "stress": [0], "cn": "厨师",     "emoji": "👨‍🍳"},

    # ===== 沪教4年级上 · 爱好与休闲 =====
    "hobby":     {"ipa": "ˈhɒbi",       "phonemes": ["h","o_short","b","i_short"],                    "syllables": ["hob","by"],        "stress": [0], "cn": "爱好",     "emoji": "🎯"},
    "reading":   {"ipa": "ˈriːdɪŋ",     "phonemes": ["r","i_long","d","i_short","ng"],                "syllables": ["rea","ding"],      "stress": [0], "cn": "阅读",     "emoji": "📖"},
    "painting":  {"ipa": "ˈpeɪntɪŋ",    "phonemes": ["p","ei","n","t","i_short","ng"],                "syllables": ["pain","ting"],     "stress": [0], "cn": "画画",     "emoji": "🎨"},
    "photo":     {"ipa": "ˈfəʊtəʊ",     "phonemes": ["f","ou","t","ou"],                              "syllables": ["pho","to"],        "stress": [0], "cn": "照片",     "emoji": "📷"},
    "film":      {"ipa": "fɪlm",        "phonemes": ["f","i_short","l","m"],                          "syllables": ["film"],            "stress": [0], "cn": "电影",     "emoji": "🎬"},
    "game":      {"ipa": "ɡeɪm",        "phonemes": ["g","ei","m"],                                   "syllables": ["game"],            "stress": [0], "cn": "游戏",     "emoji": "🎮"},
    "computer":  {"ipa": "kəmˈpjuːtə",  "phonemes": ["k","schwa_weak","m","p","j","u_long","t","schwa_weak"], "syllables": ["com","pu","ter"], "stress": [1], "cn": "电脑",  "emoji": "💻"},

    # ===== 沪教4年级上 · 节日 =====
    "Christmas": {"ipa": "ˈkrɪsməs",    "phonemes": ["k","r","i_short","s","m","schwa_weak","s"],     "syllables": ["Christ","mas"],    "stress": [0], "cn": "圣诞节",   "emoji": "🎄"},
    "festival":  {"ipa": "ˈfestɪvl",    "phonemes": ["f","e","s","t","i_short","v","l"],              "syllables": ["fes","ti","val"],  "stress": [0], "cn": "节日",     "emoji": "🎊"},
    "present":   {"ipa": "ˈpreznt",     "phonemes": ["p","r","e","z","n","t"],                        "syllables": ["pre","sent"],      "stress": [0], "cn": "礼物",     "emoji": "🎁"},
    "card":      {"ipa": "kɑːd",        "phonemes": ["k","a_long","d"],                                "syllables": ["card"],            "stress": [0], "cn": "贺卡",     "emoji": "💌"},

    # ===== 沪教4年级上 · 日常用品与衣物 =====
    "umbrella":  {"ipa": "ʌmˈbrelə",    "phonemes": ["schwa","m","b","r","e","l","schwa_weak"],       "syllables": ["um","brel","la"],  "stress": [1], "cn": "雨伞",     "emoji": "☂️"},
    "sunglasses":{"ipa": "ˈsʌnɡlɑːsɪz", "phonemes": ["s","schwa","n","g","l","a_long","s","i_short","z"], "syllables": ["sun","glas","ses"], "stress": [0], "cn": "太阳镜", "emoji": "🕶️"},
    "boot":      {"ipa": "buːt",        "phonemes": ["b","u_long","t"],                               "syllables": ["boot"],            "stress": [0], "cn": "靴子",     "emoji": "🥾"},
    "pocket":    {"ipa": "ˈpɒkɪt",      "phonemes": ["p","o_short","k","i_short","t"],                "syllables": ["poc","ket"],       "stress": [0], "cn": "口袋",     "emoji": "👖"},
    "button":    {"ipa": "ˈbʌtn",       "phonemes": ["b","schwa","t","n"],                             "syllables": ["but","ton"],       "stress": [0], "cn": "纽扣",     "emoji": "🔘"},

    # ===== 沪教4年级上 · 其他常用词 =====
    "because":   {"ipa": "bɪˈkɒz",      "phonemes": ["b","i_short","k","o_short","z"],                "syllables": ["be","cause"],      "stress": [1], "cn": "因为",     "emoji": "💡"},
    "before":    {"ipa": "bɪˈfɔː",      "phonemes": ["b","i_short","f","o_long"],                     "syllables": ["be","fore"],       "stress": [1], "cn": "在…之前",  "emoji": "⬅️"},
    "after":     {"ipa": "ˈɑːftə",      "phonemes": ["a_long","f","t","schwa_weak"],                   "syllables": ["af","ter"],        "stress": [0], "cn": "在…之后",  "emoji": "➡️"},
    "between":   {"ipa": "bɪˈtwiːn",    "phonemes": ["b","i_short","t","w","i_long","n"],              "syllables": ["be","tween"],      "stress": [1], "cn": "在…之间",  "emoji": "↔️"},
    "behind":    {"ipa": "bɪˈhaɪnd",    "phonemes": ["b","i_short","h","ai","n","d"],                  "syllables": ["be","hind"],       "stress": [1], "cn": "在…后面",  "emoji": "🔙"},
    "next":      {"ipa": "nekst",       "phonemes": ["n","e","k","s","t"],                             "syllables": ["next"],            "stress": [0], "cn": "下一个",   "emoji": "⏭️"},
    "then":      {"ipa": "ðen",         "phonemes": ["th_v","e","n"],                                  "syllables": ["then"],            "stress": [0], "cn": "然后",     "emoji": "👉"},
    "also":      {"ipa": "ˈɔːlsəʊ",     "phonemes": ["o_long","l","s","ou"],                           "syllables": ["al","so"],         "stress": [0], "cn": "也",       "emoji": "➕"},
    "together":  {"ipa": "təˈɡeðə",     "phonemes": ["t","schwa_weak","g","e","th_v","schwa_weak"],    "syllables": ["to","ge","ther"],  "stress": [1], "cn": "一起",     "emoji": "🤝"},
    "again":     {"ipa": "əˈɡen",       "phonemes": ["schwa_weak","g","e","n"],                        "syllables": ["a","gain"],        "stress": [1], "cn": "再",       "emoji": "🔁"},
    "everyone":  {"ipa": "ˈevriwʌn",    "phonemes": ["e","v","r","i_short","w","schwa","n"],           "syllables": ["eve","ry","one"],  "stress": [0], "cn": "每个人",   "emoji": "👥"},
    "something": {"ipa": "ˈsʌmθɪŋ",     "phonemes": ["s","schwa","m","th_unv","i_short","ng"],         "syllables": ["some","thing"],    "stress": [0], "cn": "某物",     "emoji": "❓"},
    "nothing":   {"ipa": "ˈnʌθɪŋ",      "phonemes": ["n","schwa","th_unv","i_short","ng"],              "syllables": ["no","thing"],      "stress": [0], "cn": "没有东西", "emoji": "🚫"},
    "everything":{"ipa": "ˈevriθɪŋ",    "phonemes": ["e","v","r","i_short","th_unv","i_short","ng"],    "syllables": ["eve","ry","thing"],"stress": [0], "cn": "一切",     "emoji": "✨"},
    "friend":    {"ipa": "frend",       "phonemes": ["f","r","e","n","d"],                             "syllables": ["friend"],          "stress": [0], "cn": "朋友",     "emoji": "👫"},
    "classmate": {"ipa": "ˈklɑːsmeɪt",  "phonemes": ["k","l","a_long","s","m","ei","t"],              "syllables": ["class","mate"],    "stress": [0], "cn": "同学",     "emoji": "🧑‍🎓"},
    "kind":      {"ipa": "kaɪnd",       "phonemes": ["k","ai","n","d"],                                "syllables": ["kind"],            "stress": [0], "cn": "友善的",   "emoji": "🤗"},
    "both":      {"ipa": "bəʊθ",        "phonemes": ["b","ou","th_unv"],                               "syllables": ["both"],            "stress": [0], "cn": "两者都",   "emoji": "✌️"},

    # ===== 教材通用词汇 =====
    "story":     {"ipa": "ˈstɔːri",     "phonemes": ["s","t","o_long","r","i_short"],                  "syllables": ["sto","ry"],        "stress": [0], "cn": "故事",     "emoji": "📖"},
    "phrase":    {"ipa": "freɪz",       "phonemes": ["f","r","ei","z"],                                "syllables": ["phrase"],          "stress": [0], "cn": "短语",     "emoji": "📝"},
    "sentence":  {"ipa": "ˈsentəns",    "phonemes": ["s","e","n","t","schwa_weak","n","s"],            "syllables": ["sen","tence"],     "stress": [0], "cn": "句子",     "emoji": "📝"},
    "word":      {"ipa": "wɜːd",        "phonemes": ["w","er_long","d"],                               "syllables": ["word"],            "stress": [0], "cn": "单词",     "emoji": "🔤"},
    "paragraph": {"ipa": "ˈpærəɡrɑːf",  "phonemes": ["p","ae","r","schwa_weak","g","r","a_long","f"],  "syllables": ["pa","ra","graph"], "stress": [0], "cn": "段落",     "emoji": "📄"},
    "dialogue":  {"ipa": "ˈdaɪəlɒɡ",    "phonemes": ["d","ai","schwa_weak","l","o_short","g"],         "syllables": ["di","a","logue"],  "stress": [0], "cn": "对话",     "emoji": "💬"},
    "passage":   {"ipa": "ˈpæsɪdʒ",     "phonemes": ["p","ae","s","i_short","j_dz"],                    "syllables": ["pas","sage"],      "stress": [0], "cn": "篇章",     "emoji": "📄"},
    "exercise":  {"ipa": "ˈeksəsaɪz",   "phonemes": ["e","k","s","schwa_weak","s","ai","z"],           "syllables": ["ex","er","cise"],  "stress": [0], "cn": "练习",     "emoji": "📝"},
    "example":   {"ipa": "ɪɡˈzɑːmpl",   "phonemes": ["i_short","g","z","a_long","m","p","l"],          "syllables": ["ex","am","ple"],   "stress": [1], "cn": "例子",     "emoji": "📌"},
    "practice":  {"ipa": "ˈpræktɪs",    "phonemes": ["p","r","ae","k","t","i_short","s"],              "syllables": ["prac","tice"],     "stress": [0], "cn": "练习",     "emoji": "✏️"},
    "review":    {"ipa": "rɪˈvjuː",     "phonemes": ["r","i_short","v","j","u_long"],                  "syllables": ["re","view"],       "stress": [1], "cn": "复习",     "emoji": "🔁"},
    "unit":      {"ipa": "ˈjuːnɪt",     "phonemes": ["j","u_long","n","i_short","t"],                  "syllables": ["u","nit"],         "stress": [0], "cn": "单元",     "emoji": "📚"},
    "text":      {"ipa": "tekst",       "phonemes": ["t","e","k","s","t"],                             "syllables": ["text"],            "stress": [0], "cn": "课文",     "emoji": "📖"},
    "grammar":   {"ipa": "ˈɡræmə",      "phonemes": ["g","r","ae","m","schwa_weak"],                   "syllables": ["gram","mar"],      "stress": [0], "cn": "语法",     "emoji": "📐"},
    "vocabulary":{"ipa": "vəˈkæbjələri","phonemes": ["v","schwa_weak","k","ae","b","j","schwa_weak","l","schwa_weak","r","i_short"], "syllables": ["vo","ca","bu","la","ry"], "stress": [1], "cn": "词汇", "emoji": "📚"},
    "pronunciation":{"ipa": "prəˌnʌnsiˈeɪʃən","phonemes": ["p","r","schwa_weak","n","schwa","s","i_short","ei","sh","schwa_weak","n"], "syllables": ["pro","nun","ci","a","tion"], "stress": [3], "cn": "发音", "emoji": "🗣️"},
    "spelling":  {"ipa": "ˈspelɪŋ",     "phonemes": ["s","p","e","l","i_short","ng"],                  "syllables": ["spel","ling"],     "stress": [0], "cn": "拼写",     "emoji": "🔤"},
    "meaning":   {"ipa": "ˈmiːnɪŋ",     "phonemes": ["m","i_long","n","i_short","ng"],                 "syllables": ["mea","ning"],      "stress": [0], "cn": "意思",     "emoji": "💡"},
    "translate": {"ipa": "trænzˈleɪt",  "phonemes": ["tr","ae","n","z","l","ei","t"],                  "syllables": ["trans","late"],    "stress": [1], "cn": "翻译",     "emoji": "🌐"},
    "dictation": {"ipa": "dɪkˈteɪʃən",  "phonemes": ["d","i_short","k","t","ei","sh","schwa_weak","n"], "syllables": ["dic","ta","tion"], "stress": [1], "cn": "听写",     "emoji": "✍️"},
    "quiz":      {"ipa": "kwɪz",        "phonemes": ["k","w","i_short","z"],                           "syllables": ["quiz"],            "stress": [0], "cn": "测验",     "emoji": "📋"},
    "test":      {"ipa": "test",        "phonemes": ["t","e","s","t"],                                 "syllables": ["test"],            "stress": [0], "cn": "测试",     "emoji": "📋"},
    "score":     {"ipa": "skɔː",        "phonemes": ["s","k","o_long"],                                "syllables": ["score"],           "stress": [0], "cn": "分数",     "emoji": "💯"},
    "mistake":   {"ipa": "mɪˈsteɪk",    "phonemes": ["m","i_short","s","t","ei","k"],                  "syllables": ["mis","take"],      "stress": [1], "cn": "错误",     "emoji": "❌"},
    "correct":   {"ipa": "kəˈrekt",     "phonemes": ["k","schwa_weak","r","e","k","t"],                "syllables": ["cor","rect"],      "stress": [1], "cn": "正确的",   "emoji": "✅"},
    "complete":  {"ipa": "kəmˈpliːt",   "phonemes": ["k","schwa_weak","m","p","l","i_long","t"],       "syllables": ["com","plete"],     "stress": [1], "cn": "完成",     "emoji": "✅"},
    "match":     {"ipa": "mætʃ",        "phonemes": ["m","ae","ch"],                                   "syllables": ["match"],           "stress": [0], "cn": "配对",     "emoji": "🔗"},
    "choose":    {"ipa": "tʃuːz",       "phonemes": ["ch","u_long","z"],                               "syllables": ["choose"],          "stress": [0], "cn": "选择",     "emoji": "👆"},
    "fill":      {"ipa": "fɪl",         "phonemes": ["f","i_short","l"],                               "syllables": ["fill"],            "stress": [0], "cn": "填写",     "emoji": "✏️"},
    "blank":     {"ipa": "blæŋk",       "phonemes": ["b","l","ae","ng","k"],                           "syllables": ["blank"],           "stress": [0], "cn": "空白",     "emoji": "⬜"},
    "number":    {"ipa": "ˈnʌmbə",      "phonemes": ["n","schwa","m","b","schwa_weak"],                "syllables": ["num","ber"],       "stress": [0], "cn": "数字",     "emoji": "🔢"},
    "letter":    {"ipa": "ˈletə",       "phonemes": ["l","e","t","schwa_weak"],                        "syllables": ["let","ter"],       "stress": [0], "cn": "字母",     "emoji": "🔤"},
    "sound":     {"ipa": "saʊnd",       "phonemes": ["s","au","n","d"],                                "syllables": ["sound"],           "stress": [0], "cn": "声音",     "emoji": "🔊"},
    "picture":   {"ipa": "ˈpɪktʃə",     "phonemes": ["p","i_short","k","ch","schwa_weak"],              "syllables": ["pic","ture"],      "stress": [0], "cn": "图片",     "emoji": "🖼️"},
    "page":      {"ipa": "peɪdʒ",       "phonemes": ["p","ei","j_dz"],                                 "syllables": ["page"],            "stress": [0], "cn": "页",       "emoji": "📄"},
    "homework":  {"ipa": "ˈhəʊmwɜːk",   "phonemes": ["h","ou","m","w","er_long","k"],                  "syllables": ["home","work"],     "stress": [0], "cn": "作业",     "emoji": "📝"},

    # ===== 课堂常用词汇（老师常说的）=====
    "please":    {"ipa": "pliːz",       "phonemes": ["p","l","i_long","z"],                            "syllables": ["please"],          "stress": [0], "cn": "请",       "emoji": "🙏"},
    "quiet":     {"ipa": "ˈkwaɪət",     "phonemes": ["k","w","ai","schwa_weak","t"],                   "syllables": ["qui","et"],        "stress": [0], "cn": "安静",     "emoji": "🤫"},
    "listen":    {"ipa": "ˈlɪsn",       "phonemes": ["l","i_short","s","n"],                           "syllables": ["lis","ten"],       "stress": [0], "cn": "听",       "emoji": "👂"},
    "repeat":    {"ipa": "rɪˈpiːt",     "phonemes": ["r","i_short","p","i_long","t"],                  "syllables": ["re","peat"],       "stress": [1], "cn": "重复",     "emoji": "🔁"},
    # "together" 已在上方定义
    "ready":     {"ipa": "ˈredi",       "phonemes": ["r","e","d","i_short"],                           "syllables": ["rea","dy"],        "stress": [0], "cn": "准备好",   "emoji": "✋"},
    "begin":     {"ipa": "bɪˈɡɪn",      "phonemes": ["b","i_short","g","i_short","n"],                 "syllables": ["be","gin"],        "stress": [1], "cn": "开始",     "emoji": "▶️"},
    "stop":      {"ipa": "stɒp",        "phonemes": ["s","t","o_short","p"],                           "syllables": ["stop"],            "stress": [0], "cn": "停",       "emoji": "⏹️"},
    "stand":     {"ipa": "stænd",       "phonemes": ["s","t","ae","n","d"],                            "syllables": ["stand"],           "stress": [0], "cn": "站",       "emoji": "🧍"},
    "sit":       {"ipa": "sɪt",         "phonemes": ["s","i_short","t"],                               "syllables": ["sit"],             "stress": [0], "cn": "坐",       "emoji": "🪑"},
    "hand":      {"ipa": "hænd",        "phonemes": ["h","ae","n","d"],                                "syllables": ["hand"],            "stress": [0], "cn": "手",       "emoji": "✋"},
    "turn":      {"ipa": "tɜːn",        "phonemes": ["t","er_long","n"],                               "syllables": ["turn"],            "stress": [0], "cn": "轮到",     "emoji": "🔄"},
    "follow":    {"ipa": "ˈfɒləʊ",      "phonemes": ["f","o_short","l","ou"],                          "syllables": ["fol","low"],       "stress": [0], "cn": "跟读",     "emoji": "👣"},
    "loud":      {"ipa": "laʊd",        "phonemes": ["l","au","d"],                                    "syllables": ["loud"],            "stress": [0], "cn": "大声的",   "emoji": "📢"},
    "slowly":    {"ipa": "ˈsləʊli",     "phonemes": ["s","l","ou","l","i_short"],                      "syllables": ["slow","ly"],       "stress": [0], "cn": "慢慢地",   "emoji": "🐢"},
    "quickly":   {"ipa": "ˈkwɪkli",     "phonemes": ["k","w","i_short","k","l","i_short"],              "syllables": ["quick","ly"],      "stress": [0], "cn": "快速地",   "emoji": "⚡"},
    "carefully": {"ipa": "ˈkeəfəli",    "phonemes": ["k","ea","f","schwa_weak","l","i_short"],          "syllables": ["care","ful","ly"], "stress": [0], "cn": "仔细地",   "emoji": "🧐"},
    "excellent": {"ipa": "ˈeksələnt",   "phonemes": ["e","k","s","schwa_weak","l","schwa_weak","n","t"], "syllables": ["ex","cel","lent"], "stress": [0], "cn": "太棒了",   "emoji": "🌟"},
    "wonderful": {"ipa": "ˈwʌndəfəl",   "phonemes": ["w","schwa","n","d","schwa_weak","f","schwa_weak","l"], "syllables": ["won","der","ful"], "stress": [0], "cn": "精彩",  "emoji": "✨"},
    "perfect":   {"ipa": "ˈpɜːfɪkt",    "phonemes": ["p","er_long","f","i_short","k","t"],              "syllables": ["per","fect"],      "stress": [0], "cn": "完美的",   "emoji": "💯"},
    "great":     {"ipa": "ɡreɪt",       "phonemes": ["g","r","ei","t"],                                "syllables": ["great"],           "stress": [0], "cn": "太好了",   "emoji": "👏"},
    "clever":    {"ipa": "ˈklevə",      "phonemes": ["k","l","e","v","schwa_weak"],                    "syllables": ["cle","ver"],       "stress": [0], "cn": "聪明的",   "emoji": "🧠"},
    "brave":     {"ipa": "breɪv",       "phonemes": ["b","r","ei","v"],                                "syllables": ["brave"],           "stress": [0], "cn": "勇敢的",   "emoji": "💪"},
    "sorry":     {"ipa": "ˈsɒri",       "phonemes": ["s","o_short","r","i_short"],                     "syllables": ["sor","ry"],        "stress": [0], "cn": "对不起",   "emoji": "😔"},
    "welcome":   {"ipa": "ˈwelkəm",     "phonemes": ["w","e","l","k","schwa_weak","m"],                "syllables": ["wel","come"],      "stress": [0], "cn": "欢迎",     "emoji": "👋"},
    "remember":  {"ipa": "rɪˈmembə",    "phonemes": ["r","i_short","m","e","m","b","schwa_weak"],       "syllables": ["re","mem","ber"],  "stress": [1], "cn": "记住",     "emoji": "🧠"},
    "forget":    {"ipa": "fəˈɡet",      "phonemes": ["f","schwa_weak","g","e","t"],                    "syllables": ["for","get"],       "stress": [1], "cn": "忘记",     "emoji": "🤔"},
    "understand":{"ipa": "ˌʌndəˈstænd", "phonemes": ["schwa","n","d","schwa_weak","s","t","ae","n","d"], "syllables": ["un","der","stand"], "stress": [2], "cn": "理解",   "emoji": "💡"},
    "guess":     {"ipa": "ɡes",         "phonemes": ["g","e","s"],                                     "syllables": ["guess"],           "stress": [0], "cn": "猜",       "emoji": "🤔"},
    "tell":      {"ipa": "tel",         "phonemes": ["t","e","l"],                                     "syllables": ["tell"],            "stress": [0], "cn": "告诉",     "emoji": "🗣️"},
    "show":      {"ipa": "ʃəʊ",         "phonemes": ["sh","ou"],                                       "syllables": ["show"],            "stress": [0], "cn": "展示",     "emoji": "👀"},
    "use":       {"ipa": "juːz",        "phonemes": ["j","u_long","z"],                                "syllables": ["use"],             "stress": [0], "cn": "使用",     "emoji": "🔧"},
    "copy":      {"ipa": "ˈkɒpi",       "phonemes": ["k","o_short","p","i_short"],                     "syllables": ["co","py"],         "stress": [0], "cn": "抄写",     "emoji": "📋"},
    "check":     {"ipa": "tʃek",        "phonemes": ["ch","e","k"],                                    "syllables": ["check"],           "stress": [0], "cn": "检查",     "emoji": "✅"},
    "discuss":   {"ipa": "dɪˈskʌs",     "phonemes": ["d","i_short","s","k","schwa","s"],               "syllables": ["dis","cuss"],      "stress": [1], "cn": "讨论",     "emoji": "💬"},
    "share":     {"ipa": "ʃeə",         "phonemes": ["sh","ea"],                                       "syllables": ["share"],           "stress": [0], "cn": "分享",     "emoji": "🤝"},
    "think":     {"ipa": "θɪŋk",        "phonemes": ["th_unv","i_short","ng","k"],                      "syllables": ["think"],           "stress": [0], "cn": "思考",     "emoji": "💭"},
    "time":      {"ipa": "taɪm",        "phonemes": ["t","ai","m"],                                    "syllables": ["time"],            "stress": [0], "cn": "时间",     "emoji": "⏰"},
    "group":     {"ipa": "ɡruːp",       "phonemes": ["g","r","u_long","p"],                            "syllables": ["group"],           "stress": [0], "cn": "小组",     "emoji": "👥"},
    "partner":   {"ipa": "ˈpɑːtnə",     "phonemes": ["p","a_long","t","n","schwa_weak"],               "syllables": ["part","ner"],      "stress": [0], "cn": "搭档",     "emoji": "🤝"},
    "team":      {"ipa": "tiːm",        "phonemes": ["t","i_long","m"],                                "syllables": ["team"],            "stress": [0], "cn": "团队",     "emoji": "👥"},
    "winner":    {"ipa": "ˈwɪnə",       "phonemes": ["w","i_short","n","schwa_weak"],                  "syllables": ["win","ner"],       "stress": [0], "cn": "赢家",     "emoji": "🏆"},
    "loser":     {"ipa": "ˈluːzə",      "phonemes": ["l","u_long","z","schwa_weak"],                   "syllables": ["lo","ser"],        "stress": [0], "cn": "输家",     "emoji": "😢"},
}

# 合并（不覆盖已有的词）
added = 0
skipped = []
for word, data in new_words.items():
    if word not in existing:
        existing[word] = data
        added += 1
    else:
        skipped.append(word)

with open("data/words.json", "w") as f:
    json.dump(existing, f, ensure_ascii=False, indent=2)

print(f"原有 {len(existing) - added} 词，新增 {added} 词，总计 {len(existing)} 词")
if skipped:
    print(f"跳过已存在的词 ({len(skipped)}): {', '.join(skipped)}")
