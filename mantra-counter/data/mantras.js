const DURGA_32_NAMES = [
  { script:"दुर्गा",                    roman:"Durga",                       keywords:["durga"] },
  { script:"दुर्गार्तिशमनी",            roman:"Durgarti Shamani",            keywords:["durgarti shamani"] },
  { script:"दुर्गापद्विनिवारिणी",       roman:"Durga Pad Vinivarini",        keywords:["durga pad vinivarini"] },
  { script:"दुर्गमच्छेदिनी",            roman:"Durgama Chhedini",            keywords:["durgama chhedini","durgamachhedini"] },
  { script:"दुर्गसाधिनी",               roman:"Durga Sadhini",               keywords:["durga sadhini"] },
  { script:"दुर्गनाशिनी",               roman:"Durga Nashini",               keywords:["durga nashini"] },
  { script:"दुर्गतोद्धारिणी",           roman:"Durga Toddharini",            keywords:["durga toddharini"] },
  { script:"दुर्गनिहन्त्री",            roman:"Durga Nihantri",              keywords:["durga nihantri"] },
  { script:"दुर्गमापहा",                roman:"Durga Mapaha",                keywords:["durga mapaha"] },
  { script:"दुर्गमज्ञानदा",             roman:"Durgama Jnanada",             keywords:["durgama jnanada","durgama gyanada"] },
  { script:"दुर्गदैत्यलोकदवानला",       roman:"Durga Daitya Loka Davanala", keywords:["durga daitya loka davanala"] },
  { script:"दुर्गमा",                   roman:"Durgama",                     keywords:["durgama","durga ma"] },
  { script:"दुर्गमालोका",               roman:"Durgama Loka",                keywords:["durgama loka"] },
  { script:"दुर्गमात्मस्वरूपिणी",       roman:"Durgamatma Svarupini",        keywords:["durgamatma svarupini","durga matma swarupini"] },
  { script:"दुर्गमार्गप्रदा",           roman:"Durga Marga Prada",           keywords:["durga marga prada"] },
  { script:"दुर्गमविद्या",              roman:"Durgama Vidya",               keywords:["durgama vidya"] },
  { script:"दुर्गमाश्रिता",             roman:"Durgam Ashrita",              keywords:["durgam ashrita","durga mashrita"] },
  { script:"दुर्गमज्ञानसंस्थाना",       roman:"Durgama Jnana Sansthana",     keywords:["durgama jnana sansthana","durga gyan sansthana"] },
  { script:"दुर्गमध्यानभासिनी",         roman:"Durgama Dhyana Bhasini",      keywords:["durgama dhyana bhasini"] },
  { script:"दुर्गमोहा",                 roman:"Durga Moha",                  keywords:["durga moha"] },
  { script:"दुर्गमगा",                  roman:"Durga Maga",                  keywords:["durga maga"] },
  { script:"दुर्गमार्थस्वरूपिणी",       roman:"Durgamartha Svarupini",       keywords:["durgamartha svarupini","durga martha swarupini"] },
  { script:"दुर्गमासुरसंहन्त्री",       roman:"Durgamasura Sanhantri",       keywords:["durgamasura sanhantri","durga masura sanhantri"] },
  { script:"दुर्गमायुधधारिणी",          roman:"Durgamayudha Dharini",        keywords:["durgamayudha dharini","durga mayudha dharini"] },
  { script:"दुर्गमाङ्गी",               roman:"Durgamangi",                  keywords:["durgamangi","durga mangi"] },
  { script:"दुर्गमाता",                 roman:"Durga Mata",                  keywords:["durga mata"] },
  { script:"दुर्गम्या",                 roman:"Durgamya",                    keywords:["durgamya","durga mya"] },
  { script:"दुर्गमेश्वरी",              roman:"Durgameshvari",               keywords:["durgameshvari","durga meshvari","durga ishwari"] },
  { script:"दुर्गभीमा",                 roman:"Durga Bhima",                 keywords:["durga bhima"] },
  { script:"दुर्गभामा",                 roman:"Durga Bhama",                 keywords:["durga bhama"] },
  { script:"दुर्गभा",                   roman:"Durga Bha",                   keywords:["durga bha"] },
  { script:"दुर्गदारिणी",               roman:"Durga Darini",                keywords:["durga darini"] }
];

const NAVKAR_MANTRA = [
  { 
    script: "णमो अरिहंताणं", 
    roman: "Namo Arihantanam", 
    keywords: ["namo arihantanam", "arihantanam", "namo arihant"] 
  },
  { 
    script: "णमो सिद्धाणं", 
    roman: "Namo Siddhanam", 
    keywords: ["namo siddhanam", "siddhanam"] 
  },
  { 
    script: "णमो आयरियाणं", 
    roman: "Namo Ayariyanam", 
    keywords: ["namo ayariyanam", "namo acharyanam", "ayariyanam"] 
  },
  { 
    script: "णमो उवज्झायाणं", 
    roman: "Namo Uvajjhayanam", 
    keywords: ["namo uvajjhayanam", "namo upadhyaynam", "uvajjhayanam"] 
  },
  { 
    script: "णमो लोए सव्वसाहूणं", 
    roman: "Namo Loe Savva Sahunam", 
    keywords: ["namo loe savva sahunam", "namo loe savvasahunam", "savva sahunam"] 
  },
  { 
    script: "एसो पंच नमोक्कारो", 
    roman: "Eso Panch Namokaro", 
    keywords: ["eso panch namokaro", "eso panch namukkaro", "panch namokaro"] 
  },
  { 
    script: "सव्वपावप्पणासणो", 
    roman: "Savva Pavappanasano", 
    keywords: ["savva pavappanasano", "savvapavappanasano"] 
  },
  { 
    script: "मंगलाणं च सव्वेसिं", 
    roman: "Mangalanam Cha Savvesim", 
    keywords: ["mangalanam cha savvesim", "mangalanam savvesim"] 
  },
  { 
    script: "पढमं हवै मंगलं", 
    roman: "Padhamam Havai Mangalam", 
    keywords: ["padhamam havai mangalam", "padhamam havei mangalam"] 
  }
];

const MANTRAS = [
  { id:"om",          script:"ॐ",                    roman:"Aum / Om",              keywords:["om","aum"] },
  { id:"ram",         script:"राम",                   roman:"Ram",                   keywords:["ram","rama","raam"] },
  { id:"shivaya",     script:"ॐ नमः शिवाय",           roman:"Om Namah Shivaya",      keywords:["om namah shivaya","om nama shivaya","namah shivaya","nama shivaya"] },
  { id:"kali",        script:"ॐ क्रीं कालिकायै नमः",  roman:"Om Kreem Kalikaye Namaha", keywords:["om kreem kali kaye namaha","kreem kalikaye namaha"] },
  { id:"krishna",     script:"हरे कृष्ण",             roman:"Hare Krishna",          keywords:["hare krishna","hari krishna","hare krsna"] },
  { id:"ganesh",      script:"ॐ गं गणपतये नमः",       roman:"Om Gam Ganapataye Namaha", keywords:["om gam ganapataye namaha","ganapataye namaha"] },
  { id:"soham",       script:"सो हम्",                roman:"So Ham",                keywords:["so ham","so hum","soham"] },
  { id:"shanti",      script:"ॐ शान्तिः",             roman:"Om Shanti",             keywords:["om shanti","aum shanti"] },
  { id:"durga32",     script:"दुर्गा",                roman:"32 Names of Maa Durga", isSequence:true, sequence:DURGA_32_NAMES },
  { id:"navkar",     script:"णमो",                roman:"Navkar Mantra", isSequence:true, sequence:NAVKAR_MANTRA },
];
