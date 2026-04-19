const router = require('express').Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const QuizResult = require('../models/QuizResult');

// ─── Massive Question Bank ────────────────────────────────────────────────────
const QUESTIONS = {
  JavaScript: {
    Beginner: [
      { id:'js-b1', q:'What keyword declares a block-scoped variable?', options:['var','let','const','define'], answer:'let' },
      { id:'js-b2', q:'Which method adds an element to the end of an array?', options:['push()','pop()','shift()','splice()'], answer:'push()' },
      { id:'js-b3', q:'What does `typeof null` return?', options:['"null"','"undefined"','"object"','"boolean"'], answer:'"object"' },
      { id:'js-b4', q:'Which operator checks value AND type equality?', options:['==','===','=','!='], answer:'===' },
      { id:'js-b5', q:'How do you write a single-line comment in JavaScript?', options:['/* comment */','// comment','# comment','-- comment'], answer:'// comment' },
      { id:'js-b6', q:'What does `NaN` stand for?', options:['No Active Number','Not a Number','Null and Nothing','Negative Any Number'], answer:'Not a Number' },
      { id:'js-b7', q:'Which method converts a string to uppercase?', options:['toUpperCase()','uppercase()','toUpper()','upper()'], answer:'toUpperCase()' },
      { id:'js-b8', q:'What is the result of `2 + "3"` in JavaScript?', options:['5','23','"23"','Error'], answer:'"23"' },
    ],
    Intermediate: [
      { id:'js-i1', q:'What does a Promise represent?', options:['Synchronous result','Eventual completion/failure of async op','A callback function','An error handler'], answer:'Eventual completion/failure of async op' },
      { id:'js-i2', q:'What is a closure?', options:['A way to close browser tabs','Function accessing outer scope variables','An error type','A loop construct'], answer:'Function accessing outer scope variables' },
      { id:'js-i3', q:'Which array method creates a new array with elements passing a test?', options:['map()','reduce()','filter()','forEach()'], answer:'filter()' },
      { id:'js-i4', q:'What is event delegation?', options:['Delegating events to CSS','Attaching single listener to parent for child events','Removing event listeners','Emitting custom events'], answer:'Attaching single listener to parent for child events' },
      { id:'js-i5', q:'What does `Array.from({length:3}, (_,i)=>i)` return?', options:['[1,2,3]','[0,1,2]','[undefined x3]','Error'], answer:'[0,1,2]' },
      { id:'js-i6', q:'What is the output of `[...new Set([1,1,2,3,3])]`?', options:['[1,1,2,3,3]','[1,2,3]','Set {1,2,3}','Error'], answer:'[1,2,3]' },
    ],
    Advanced: [
      { id:'js-a1', q:'What is the event loop?', options:['A for-loop syntax','Mechanism that handles async callbacks via call stack & queue','Browser rendering cycle','DOM update cycle'], answer:'Mechanism that handles async callbacks via call stack & queue' },
      { id:'js-a2', q:'What does `Object.freeze()` do?', options:['Prevents all modifications to an object','Deeply clones an object','Converts object to JSON','Deletes all object properties'], answer:'Prevents all modifications to an object' },
      { id:'js-a3', q:'What is a WeakMap used for?', options:['Immutable maps','Maps with weak key references (GC-able)','Ordered maps','Synchronous iteration'], answer:'Maps with weak key references (GC-able)' },
      { id:'js-a4', q:'What is the Temporal Dead Zone (TDZ)?', options:['Time between script start and DOMContentLoaded','Period where let/const exist but are uninitialized','Zone where var is hoisted','Garbage collection pause'], answer:'Period where let/const exist but are uninitialized' },
    ]
  },
  Python: {
    Beginner: [
      { id:'py-b1', q:'How do you start a comment in Python?', options:['//','/*','#','--'], answer:'#' },
      { id:'py-b2', q:'Which function prints output in Python 3?', options:['echo()','printf()','print()','console.log()'], answer:'print()' },
      { id:'py-b3', q:'What is the result of `5 // 2` in Python?', options:['2.5','2','3','2.0'], answer:'2' },
      { id:'py-b4', q:'Which keyword defines a function?', options:['function','def','fn','func'], answer:'def' },
      { id:'py-b5', q:'What data type is `[1, 2, 3]`?', options:['tuple','set','list','array'], answer:'list' },
      { id:'py-b6', q:'How do you get the length of a list `lst`?', options:['lst.length','len(lst)','lst.size()','sizeof(lst)'], answer:'len(lst)' },
      { id:'py-b7', q:'What is the Python keyword for "and"?', options:['&&','and','&','AND'], answer:'and' },
      { id:'py-b8', q:'What does `range(5)` produce?', options:['[1,2,3,4,5]','[0,1,2,3,4]','[0,1,2,3,4,5]','range object from 1 to 5'], answer:'[0,1,2,3,4]' },
    ],
    Intermediate: [
      { id:'py-i1', q:'What is a list comprehension?', options:['Method to sort lists','Concise way to create lists','Method to filter lists only','A type of linked list'], answer:'Concise way to create lists' },
      { id:'py-i2', q:'What does `*args` allow in a function?', options:['Only keyword arguments','Variable number of positional arguments','Unpacking a dict','Required arguments'], answer:'Variable number of positional arguments' },
      { id:'py-i3', q:'What is a decorator?', options:['CSS styling for Python','Function that modifies another function','A comment style','A class attribute'], answer:'Function that modifies another function' },
      { id:'py-i4', q:'What does `enumerate()` return?', options:['Only indices','Only values','Index-value pairs','A sorted iterable'], answer:'Index-value pairs' },
      { id:'py-i5', q:'What is the difference between a tuple and a list?', options:['Tuples are faster only','Tuples are immutable, lists are mutable','Lists can hold mixed types','No difference'], answer:'Tuples are immutable, lists are mutable' },
      { id:'py-i6', q:'What does the `yield` keyword do?', options:['Returns multiple values at once','Pauses function and returns a generator value','Throws an exception','Imports a module'], answer:'Pauses function and returns a generator value' },
    ],
    Advanced: [
      { id:'py-a1', q:'What is the GIL in CPython?', options:['Global Import Lock','Global Interpreter Lock preventing true multi-threading','Graphics Interface Layer','General Input Listener'], answer:'Global Interpreter Lock preventing true multi-threading' },
      { id:'py-a2', q:'What is a metaclass?', options:['A base class','Class that defines behavior of other classes','Abstract class','A mixin'], answer:'Class that defines behavior of other classes' },
      { id:'py-a3', q:'What does `__slots__` do?', options:['Restricts time slots for threads','Restricts instance attributes to save memory','Defines time complexity','Creates property slots'], answer:'Restricts instance attributes to save memory' },
      { id:'py-a4', q:'What is the purpose of `__enter__` and `__exit__`?', options:['Constructor/Destructor','Context manager protocol','Import hooks','Module entry points'], answer:'Context manager protocol' },
    ]
  },
  Java: {
    Beginner: [
      { id:'ja-b1', q:'What is the entry point method in Java?', options:['start()','main()','init()','run()'], answer:'main()' },
      { id:'ja-b2', q:'Which keyword creates an object instance?', options:['create','new','make','build'], answer:'new' },
      { id:'ja-b3', q:'What does JVM stand for?', options:['Java Virtual Memory','Java Version Manager','Java Virtual Machine','Java Verified Module'], answer:'Java Virtual Machine' },
      { id:'ja-b4', q:'Which access modifier makes a member accessible only within its class?', options:['public','protected','default','private'], answer:'private' },
      { id:'ja-b5', q:'What type stores whole numbers in Java?', options:['float','double','int','char'], answer:'int' },
      { id:'ja-b6', q:'How do you end a statement in Java?', options:[':','newline',';','.'], answer:';' },
      { id:'ja-b7', q:'Which keyword defines a class that cannot be instantiated?', options:['sealed','static','abstract','final'], answer:'abstract' },
      { id:'ja-b8', q:'What does `System.out.println()` do?', options:['Reads input','Prints text with newline','Prints without newline','Opens a dialog'], answer:'Prints text with newline' },
    ],
    Intermediate: [
      { id:'ja-i1', q:'What is method overloading?', options:['Overriding parent methods','Multiple methods with same name but different params','Using @Override annotation','Calling super methods'], answer:'Multiple methods with same name but different params' },
      { id:'ja-i2', q:'What is an interface in Java?', options:['A class with some abstract methods','A fully abstract contract with method signatures','A data structure','A design pattern'], answer:'A fully abstract contract with method signatures' },
      { id:'ja-i3', q:'What is autoboxing?', options:['Auto-importing classes','Automatic conversion between primitives and wrappers','Memory management','Garbage collection'], answer:'Automatic conversion between primitives and wrappers' },
      { id:'ja-i4', q:'What does `final` mean for a variable?', options:['It is static','Its value cannot be changed after assignment','It must be initialized in constructor','It is thread-safe'], answer:'Its value cannot be changed after assignment' },
      { id:'ja-i5', q:'What is the purpose of `try-with-resources`?', options:['Tries multiple code paths','Auto-closes resources implementing AutoCloseable','Handles multiple exceptions','Retries failed operations'], answer:'Auto-closes resources implementing AutoCloseable' },
      { id:'ja-i6', q:'What is Java generics?', options:['Generic naming conventions','Type-safe parameterized classes/methods','Auto-casting feature','Runtime type checking'], answer:'Type-safe parameterized classes/methods' },
    ],
    Advanced: [
      { id:'ja-a1', q:'What is the difference between heap and stack memory?', options:['No difference','Stack for methods/locals; heap for objects','Heap is faster','Stack stores all objects'], answer:'Stack for methods/locals; heap for objects' },
      { id:'ja-a2', q:'What is a volatile variable?', options:['A variable that changes type','Variable visible to all threads from main memory','A constant','A thread-local variable'], answer:'Variable visible to all threads from main memory' },
      { id:'ja-a3', q:'What does the `synchronized` keyword do?', options:['Makes code run faster','Ensures only one thread executes a block at a time','Syncs with database','Sorts collections'], answer:'Ensures only one thread executes a block at a time' },
      { id:'ja-a4', q:'What is reflection in Java?', options:['Code documentation','Ability to inspect/modify classes at runtime','Memory reflection','Mirror pattern'], answer:'Ability to inspect/modify classes at runtime' },
    ]
  },
  TypeScript: {
    Beginner: [
      { id:'ts-b1', q:'TypeScript is a superset of which language?', options:['Java','C#','JavaScript','Python'], answer:'JavaScript' },
      { id:'ts-b2', q:'Which keyword declares a type alias?', options:['interface','class','type','typedef'], answer:'type' },
      { id:'ts-b3', q:'What does TypeScript compile to?', options:['Machine code','Java bytecode','JavaScript','WebAssembly'], answer:'JavaScript' },
      { id:'ts-b4', q:'What does `?` mean after a property name?', options:['It is required','It is optional','It is readonly','It is nullable'], answer:'It is optional' },
      { id:'ts-b5', q:'What type accepts any value?', options:['unknown','void','any','never'], answer:'any' },
      { id:'ts-b6', q:'How do you annotate a string variable?', options:['let x: String','let x: string','string x','x as string'], answer:'let x: string' },
    ],
    Intermediate: [
      { id:'ts-i1', q:'What is a union type?', options:['Combining two interfaces','Type that can be one of several types','Merging two classes','A mixin pattern'], answer:'Type that can be one of several types' },
      { id:'ts-i2', q:'What is a generic type?', options:['A common base type','Parameterized type for reusability','A utility type','An alias'], answer:'Parameterized type for reusability' },
      { id:'ts-i3', q:'What does the `Partial<T>` utility type do?', options:['Makes all properties required','Makes all properties optional','Picks a subset of properties','Makes type readonly'], answer:'Makes all properties optional' },
      { id:'ts-i4', q:'What is a discriminated union?', options:['A union with all same types','Union types with a shared literal property for narrowing','A private union','An enum-like union'], answer:'Union types with a shared literal property for narrowing' },
    ],
    Advanced: [
      { id:'ts-a1', q:'What is a conditional type?', options:['If-else in runtime','Type that resolves based on a type condition','Optional type','Type guard'], answer:'Type that resolves based on a type condition' },
      { id:'ts-a2', q:'What is `infer` used for?', options:['Runtime type inference','Inferring types within conditional types','Auto-importing types','Type casting'], answer:'Inferring types within conditional types' },
      { id:'ts-a3', q:'What are decorators in TypeScript?', options:['CSS decorations','Special annotations that modify class/member behavior','Comments','Type assertions'], answer:'Special annotations that modify class/member behavior' },
    ]
  },
  Rust: {
    Beginner: [
      { id:'rs-b1', q:'What is the Rust ownership rule?', options:['Multiple owners allowed','Each value has exactly one owner','Ownership is shared','No ownership concept'], answer:'Each value has exactly one owner' },
      { id:'rs-b2', q:'Which keyword declares an immutable variable?', options:['const','let','mut','var'], answer:'let' },
      { id:'rs-b3', q:'How do you make a variable mutable in Rust?', options:['var x','let mut x','mutable x','mut x'], answer:'let mut x' },
      { id:'rs-b4', q:'What does `println!` end with?', options:['()','{}','[]','!()'], answer:'!()' },
      { id:'rs-b5', q:'What is a "borrow" in Rust?', options:['Stealing ownership','Taking a reference without owning','Cloning data','Moving value'], answer:'Taking a reference without owning' },
    ],
    Intermediate: [
      { id:'rs-i1', q:'What is the Result type used for?', options:['Math results','Error handling with Ok/Err variants','Return values','Async results'], answer:'Error handling with Ok/Err variants' },
      { id:'rs-i2', q:'What is a trait?', options:['A struct feature','A shared interface of behavior (like interface)','A module system','A lifetime annotation'], answer:'A shared interface of behavior (like interface)' },
      { id:'rs-i3', q:'What does the `?` operator do in Rust?', options:['Optional chaining','Propagates errors (unwrap or return Err)','Checks for None','Bitwise OR'], answer:'Propagates errors (unwrap or return Err)' },
      { id:'rs-i4', q:'What are lifetimes used for?', options:['Measuring code runtime','Ensuring references are valid for correct duration','Garbage collection','Memory allocation'], answer:'Ensuring references are valid for correct duration' },
    ],
    Advanced: [
      { id:'rs-a1', q:'What is a smart pointer?', options:['A raw pointer','Pointer with additional metadata/ownership behavior','A reference','A null-safe pointer'], answer:'Pointer with additional metadata/ownership behavior' },
      { id:'rs-a2', q:'What does `Arc<Mutex<T>>` provide?', options:['Single-threaded shared mutable state','Thread-safe shared mutable state','Atomic integers','Immutable shared state'], answer:'Thread-safe shared mutable state' },
      { id:'rs-a3', q:'What is a macro in Rust?', options:['A function','Code generation via metaprogramming','A trait','An enum variant'], answer:'Code generation via metaprogramming' },
    ]
  }
};

// GET /api/quiz/languages
router.get('/languages', auth, (req, res) => {
  const langs = Object.keys(QUESTIONS).map(lang => ({
    name: lang,
    difficulties: Object.keys(QUESTIONS[lang]),
    totalQuestions: Object.values(QUESTIONS[lang]).reduce((a, qs) => a + qs.length, 0)
  }));
  res.json(langs);
});

// GET /api/quiz/questions/:language/:difficulty
router.get('/questions/:language/:difficulty', auth, (req, res) => {
  const { language, difficulty } = req.params;
  const bank = QUESTIONS[language]?.[difficulty];
  if (!bank) return res.status(404).json({ message: 'Questions not found' });

  // Shuffle and pick up to 8
  const shuffled = [...bank].sort(() => Math.random() - 0.5).slice(0, 8);
  // Remove answers from response
  const questions = shuffled.map(({ answer, ...q }) => ({
    ...q, options: q.options.sort(() => Math.random() - 0.5)
  }));
  res.json({ questions, total: questions.length });
});

// POST /api/quiz/submit
router.post('/submit', auth, async (req, res) => {
  try {
    const { language, difficulty, answers, timeTaken } = req.body;
    const bank = QUESTIONS[language]?.[difficulty];
    if (!bank) return res.status(400).json({ message: 'Invalid quiz' });

    const answerMap = Object.fromEntries(bank.map(q => [q.id, q.answer]));

    let correct = 0;
    const detailedAnswers = answers.map(a => {
      const correctAns = answerMap[a.questionId];
      const isCorrect = a.selected === correctAns;
      if (isCorrect) correct++;
      return { questionId: a.questionId, question: a.question, selected: a.selected, correct: correctAns, isCorrect };
    });

    const total = answers.length;
    const score = Math.round((correct / total) * 100);
    const xpEarned = calculateXP(score, difficulty, timeTaken);

    const result = await QuizResult.create({
      user: req.user._id, language, difficulty,
      score, correct, total, timeTaken, xpEarned,
      answers: detailedAnswers
    });

    // Update user stats
    const user = req.user;
    user.totalQuizzes += 1;
    user.totalCorrect += correct;
    user.totalQuestions += total;
    user.xp += xpEarned;

    // Per-language stats
    let langStat = user.languageStats.find(s => s.language === language);
    if (!langStat) {
      user.languageStats.push({ language, quizzesTaken: 0, correctAnswers: 0, totalAnswers: 0, bestScore: 0 });
      langStat = user.languageStats[user.languageStats.length - 1];
    }
    langStat.quizzesTaken += 1;
    langStat.correctAnswers += correct;
    langStat.totalAnswers += total;
    if (score > langStat.bestScore) langStat.bestScore = score;
    langStat.level = computeLevel(langStat.quizzesTaken, langStat.correctAnswers / langStat.totalAnswers);

    await user.save();

    res.json({ score, correct, total, xpEarned, result: result._id, answers: detailedAnswers });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

function calculateXP(score, difficulty, timeTaken) {
  const base = { Beginner: 50, Intermediate: 100, Advanced: 150 }[difficulty] || 50;
  const scoreMultiplier = score / 100;
  const timeBonus = timeTaken < 60 ? 20 : timeTaken < 120 ? 10 : 0;
  return Math.round(base * scoreMultiplier + timeBonus);
}

function computeLevel(quizzesTaken, accuracy) {
  if (quizzesTaken >= 20 && accuracy >= 0.85) return 'Expert';
  if (quizzesTaken >= 10 && accuracy >= 0.70) return 'Advanced';
  if (quizzesTaken >= 5 && accuracy >= 0.55) return 'Intermediate';
  return 'Beginner';
}

module.exports = router;
