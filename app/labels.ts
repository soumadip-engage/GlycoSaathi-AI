// One stable English key per action keeps form values and API data language-neutral.
const phrases: Record<string, [string, string]> = {
  Overview: ["सारांश", "সারাংশ"],
  Glucose: ["शुगर", "শর্করা"],
  Medicines: ["दवाइयाँ", "ওষুধ"],
  "Meal planner": ["भोजन योजना", "খাবারের পরিকল্পনা"],
  "Care circle": ["देखभाल समूह", "যত্নের দল"],
  Documents: ["दस्तावेज़", "নথি"],
  Reports: ["रिपोर्ट", "রিপোর্ট"],
  "Care guide": ["सहायक", "সহায়ক"],
  Research: ["शोध", "গবেষণা"],
  Profile: ["प्रोफ़ाइल", "প্রোফাইল"],
  "My health": ["मेरा स्वास्थ्य", "আমার স্বাস্থ্য"],
  "Care & records": ["देखभाल और रिकॉर्ड", "যত্ন ও নথি"],
  Support: ["सहायता", "সহায়তা"],
  "Quick log": ["दर्ज करें", "নথিভুক্ত করুন"],
  "Daily check-in": ["आज का विवरण", "আজকের তথ্য"],
  "Log glucose": ["शुगर दर्ज करें", "শর্করা লিখুন"],
  "Add medicine": ["दवा जोड़ें", "ওষুধ যোগ করুন"],
  "Add document": ["दस्तावेज़ जोड़ें", "নথি যোগ করুন"],
  "Log a meal": ["भोजन दर्ज करें", "খাবার লিখুন"],
  "Log this meal": ["यह भोजन दर्ज करें", "এই খাবার লিখুন"],
  "Save changes": ["सहेजें", "সংরক্ষণ করুন"],
  "Save reading": ["रीडिंग सहेजें", "মান সংরক্ষণ করুন"],
  "Mark taken": ["ले लिया", "নিয়েছি"],
  "Undo confirmation": ["पुष्टि हटाएँ", "নিশ্চিতকরণ ফিরিয়ে নিন"],
  "Record refill": ["नई आपूर्ति दर्ज करें", "নতুন মজুত লিখুন"],
  "View all": ["सभी देखें", "সব দেখুন"],
  Preferences: ["पसंद", "পছন্দ"],
  "Edit profile": ["प्रोफ़ाइल बदलें", "প্রোফাইল বদলান"],
  "Emergency help": ["आपातकालीन सहायता", "জরুরি সহায়তা"],
  "Today’s meals": ["आज का भोजन", "আজকের খাবার"],
  "Glucose trends": ["शुगर का रुझान", "শর্করার প্রবণতা"],
  "See history": ["इतिहास", "ইতিহাস"],
  "Add reading": ["रीडिंग जोड़ें", "রিডিং যোগ করুন"],
  Breakfast: ["नाश्ता", "সকালের খাবার"],
  Lunch: ["दोपहर का खाना", "দুপুরের খাবার"],
  Snack: ["हल्का नाश्ता", "জলখাবার"],
  Dinner: ["रात का खाना", "রাতের খাবার"],
  Today: ["आज", "আজ"],
  "Food preferences": ["भोजन की पसंद", "খাবারের পছন্দ"],
  Fasting: ["खाली पेट", "খালি পেটে"],
  "Before meal": ["भोजन से पहले", "খাবারের আগে"],
  "After meal": ["भोजन के बाद", "খাবারের পরে"],
  Bedtime: ["सोते समय", "শোয়ার সময়"],
  Other: ["अन्य", "অন্যান্য"],
  Context: ["समय का प्रकार", "পরিমাপের সময়"],
  "Reading history": ["रीडिंग इतिहास", "রিডিংয়ের ইতিহাস"],
  "Print / PDF": ["प्रिंट / PDF", "প্রিন্ট / PDF"],
  Notifications: ["सूचनाएँ", "বিজ্ঞপ্তি"],
  All: ["सभी", "সব"],
  Namaste: ["नमस्ते", "নমস্কার"],
  "Here’s your health overview for today.": [
    "आज की स्वास्थ्य जानकारी।",
    "আজকের স্বাস্থ্যের সারাংশ।",
  ],
  "Fictional demo": ["काल्पनिक डेमो", "নমুনা তথ্য"],
};
export function translate(language: string, key: string) {
  const pair = phrases[key];
  return !pair
    ? key
    : language === "বাংলা"
      ? pair[1]
      : language === "हिन्दी"
        ? pair[0]
        : key;
}
