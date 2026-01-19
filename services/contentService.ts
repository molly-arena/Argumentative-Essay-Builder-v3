import { ParagraphContent, ParagraphType, Step, AnalysisStrategy } from '../types';

const analysisStrategies: AnalysisStrategy[] = [
  {
    purpose: "Clarify: explain the meaning, define words, give examples",
    description: "Make clear what something means in the quote.",
    subStrategies: [
      {
        name: "explain a process (the steps or parts of doing something that was mentioned in the quote or that helps to understand the quote)",
        description: "",
        stems: [
          "placeholder_topic involves the following steps: ____.",
          "Important parts of the placeholder_topic process include ____.",
          "To understand how placeholder_topic works, one must first recognize that ____."
        ]
      },
      {
        name: "provide context (background information) for something in the quote",
        description: "",
        stems: [
          "To understand the importance of this, it is necessary to note that _____.",
          "The history of ____ is relevant here because ____.",
          "Placeholder_idea~from~quote has been tried before, and it ((pick one: worked / did not work)) because ___.",
          "This idea cannot be fully appreciated unless we also realize that ____."
        ]
      },
      {
        name: "provide an example of something in the quote",
        description: "",
        stems: [
          "For example, ____.",
          "One compelling instance of placeholder_detail is ____.",
          "A case in point is _____, which reveals that ____."
        ]
      },
      {
        name: "provide an analogy (compare something in the quote to something else)",
        description: "",
        stems: [
          "placeholder_detail would be like ___, because ___.",
          "placeholder_detail is tantamount to ____.",
          "____ is just as bad as if ___.",
          "Think of it like this: ____.",
          "In other words, this demonstrates that ___."
        ]
      },
      {
        name: "explain the meaning of a content-specific term",
        description: "",
        stems: [
          "In this context, the term placeholder_word signifies ___.",
          "Here, the word placeholder_word can be defined as ___.",
          "The acronym ___ stands for ___, meaning ___.",
          "placeholder_word does not just mean ___; it also means ___.",
          "Notice the word choice here: placeholder_word. This means ___."
        ]
      }
    ]
  },
  {
    purpose: "Connect: bring it back to your reason/claim or tie it to other evidence",
    description: "Connect the quote to another quote, to your reason, and/or to your claim.",
    subStrategies: [
      {
        name: "show how pieces of evidence are similar",
        description: "",
        stems: [
          "Compare this to the previously noted placeholder_other~detail; they both ___.",
          "To grasp how important this is, remember that placeholder_other~detail. Together, these convey ___.",
          "Much like placeholder_someone said, here it is evident that ___.",
          "These two pieces of the puzzle indicate ___ because ____.",
          "Similar to placeholder_other~idea, this suggests that placeholder_similar_idea.",
          "Seeing this evidence side by side, one must conclude ____."
        ]
      },
      {
        name: "show how pieces of evidence are different",
        description: "",
        stems: [
           "In contrast to the earlier suggestion that ___, this makes the point that ___.",
           "Unlike placeholder_someone, the fact that ___ indicates ___.",
           "Although it may have seemed like ____, now it is apparent that ____."
        ]
      },
      {
        name: "show how the evidence relates to the reason your paragraph is discussing",
        description: "",
        stems: [
          "Evidently, placeholder_reason is true due to ____ (placeholder_restate~key~point~from~quote.).",
          "Is it clear now why placeholder_reason? placeholder_restate~key~point~from~quote.",
          "Because of this, we can see that placeholder_reason must be taken seriously."
        ]
      }
    ]
  },
  {
    purpose: "Comment: share what it makes you think/feel",
    description: "Give your opinion/review of some part of the quote—say a feeling it should create, etc.",
    subStrategies: [
      {
        name: "point out strengths (and possibly weaknesses) of the source: who said/wrote this?",
        description: "",
        stems: [
          "Because the writer, placeholder_someone, has deep knowledge about ___, this idea that placeholder_idea~from~quote is especially convincing.",
          "The organization ___ is full of experts on placeholder_topic, so they likely know what they are talking about when they say placeholder_idea~from~quote.",
          "Although placeholder_someone could be biased because they ___, the information still seems reliable, given that ___.",
      "Notice the title held by placeholder_someone. Their years of experience in ____ make them a highly credible source of information about placeholder_idea~from~quote."
        ]
      },
      {
        name: "point out strengths (and possibly weaknesses) of the type of evidence",
        description: "",
        isEvidenceTypePicker: true,
        stems: [] 
      },
      {
        name: "reveal a consequence of the evidence or supporting reason",
        description: "",
        stems: [
          "Because of this, placeholder_consequence~or~result.",
          "This will inevitably lead to placeholder_consequence~or~result.",
          "Right away, the result will be placeholder_consequence~or~result, and as time goes on, the effect will ((pick one: increase / decrease / worsen / escalate / improve)) because ___.",
          "Eventually, placeholder_consequence~or~result will ensue.",
          "The end result ((pick one: was / is / will be)) that placeholder_consequence~or~result.",
          "Most predict that this will have an impact on placeholder_consequence~or~result.",
          "This will have consequences such as placeholder_consequence~or~result.",
          "placeholder_group~of~people will face detrimental outcomes, because ___.",
          "A bonus of the decision ((pick one: was / is / will be)) that placeholder_consequence~or~result.",
          "Unintended side effects of placeholder_idea~from~quote ((pick one: included / include / may include)) placeholder_consequence~or~result.",
          "Not enough people are paying attention to how ((pick one: positive / negative)) this could be due to placeholder_consequence~or~result.",
          "This will benefit placeholder_group~of~people because ___."
        ]
      },
      {
        name: "state an emotional reaction to the evidence",
        description: "",
        stems: [
          "This fact is placeholder_emotion~being~caused because ___.",
          "That idea is unfair because ___.",
          "___ is the only fair way to handle ___.",
          "Anyone who hears this should feel placeholder_emotion since ___.",
          "Wait, is that true? The idea of placeholder_idea~from~quote is so shocking because ___."
        ]
      },
      {
        name: "draw a conclusion based on the evidence",
        description: "",
        stems: [
          "Therefore, it is clear that ___.",
          "Because of this, we can conclude that ___.",
          "Details like placeholder_detail establish the truth of placeholder_claim in that ___.",
          "Could anyone now argue that placeholder_counterargument is true? No, because ___.",
          "The answer is obvious: placeholder_claim because ___."
        ]
      },
      {
        name: "explain the significance of a piece of evidence",
        description: "",
        stems: [
          "placeholder_detail matters because ___.",
          "So what? Well, placeholder_why~it~matters.",
          "Though this may seem like a small point, it is very important because ___.",
          "On a deeper level, this means that ___.",
          "The impact on placeholder_group~of~people will be especially significant, considering that ___.",
          "For placeholder_group~of~people, this means ___."
        ]
      }
    ]
  }
];

const rebuttalSuggestions = [
    { purpose: "Wrong", stems: [
        { stem: "That is plainly incorrect; the truth is that ___." },
        { stem: "The point may appear plausible, but in fact ___." },
        { stem: "While this position is popular, it is not supported by facts such as ___." },
        { stem: "At first glance, this view seems convincing, but ___." },
        { stem: "Placeholder_idea~from~quote is simply not the case, because ___." },
        { stem: "If that idea feels placeholder_pick~a_flaw, that is because _____." }
    ]},
    { purpose: "Partly wrong / missing something", stems: [
        { stem: "What placeholder_someone's argument overlooks is that ___." },
        { stem: "Although part of this claim is valid, it suffers from a flaw: specifically, placeholder_flaw." },
        { stem: "This belief rests on the incorrect assumption that ___, when really, ___." },
        { stem: "placeholder_someone contradicts themselves here: ___ and ____ can’t both be true." }
    ]},
    { purpose: "Weak", stems: [
        { stem: "Despite its accuracy, this cannot compete with the reality that ____." },
        { stem: "More urgently, however, ___." },
        { stem: "Outweighing that, though, is the fact that ___." },
        { stem: "That may be true, but it is a minor point compared with ___." }
    ]}
];

const rebuttalRevisionQuestions = [
    "Did you explain why this exact quote is wrong or weak? (Revise if you went off-topic or repeated your claim with no new ideas.)",
    "Could you bring in another quote to help prove how wrong/weak this counterargument is?", "Is it clear you disagree, even if you felt the evidence made some good points?"
];

const conclusionSentenceSuggestions = [
    { purpose: "Transition options", stems: [
      { stem: "With all of this in mind, ..." },
      { stem: "In sum, ..." },
      { stem: "Hence," },
      { stem: "Consequently, ..." },
      { stem: "Accordingly, ..." },
      { stem: "Altogether, ..." },
      { stem: "In essence, ..." },
      { stem: "Above all, ..." }
    ] },
    { purpose: "Strategies to restate topic sentence", stems: [
        { stem: "[bold][italic]Use Synonyms[/italic][/bold]\nReplace some words with synonyms.\nlink_thesaurus\n\n[bold]Example:[/bold]\nInstead of saying [color:blue]beneficial[/color], you could say [color:green]valuable[/color] or [color:green]helpful[/color]." },
        { stem: "[bold][italic]Action Check[/italic][/bold]\nInstead of an adjective phrase, use a verb phrase.\n\n[bold]Example:[/bold]\n[color:blue]Original:[/color] The policy is [color:blue]very effective[/color].\n[color:green]Revised:[/color] The policy [color:green]produces results[/color]." },
        { stem: "[bold][italic]Description Check[/italic][/bold]\nInstead of a verb phrase, use an adjective phrase.\n\n[bold]Example:[/bold]\n[color:blue]Original:[/color] The plan [color:blue]failed miserably[/color].\n[color:green]Revised:[/color] The plan was [color:green]completely unsuccessful[/color]." },
        { stem: "[bold][italic]Sentence Fusion[/italic][/bold]\nCombine two short sentences using a conjunction like 'and' or 'but'.\n\n[bold]Example:[/bold]\n[color:blue]Original:[/color] Exercise is good. It helps your heart.\n[color:green]Revised:[/color] Exercise is good [color:green]because[/color] it helps your heart." }
    ] }
];

const counterConclusionSuggestions = [
    { purpose: "Transition options", stems: [
      { stem: "With all of this in mind, ..." },
      { stem: "In sum, ..." },
      { stem: "Consequently, ..." },
      { stem: "Accordingly, ..." },
      { stem: "Therefore, ..." },
      { stem: "Thus," }
    ] },
    { purpose: "Strategies to reinforce your claim", stems: [
        { stem: "it is clear that [your claim with at least 2 words replaced with others]." },
        { stem: "despite the objections, [your claim] remains the best path." },
        { stem: "we must [your claim]." },
        { stem: "these arguments cannot outweigh the strengths of those for [your claim]." }
    ]}
];

const standardQuoteStems = [
    { stem: 'As Text # puts it, "______________" (line #).' },
    { stem: 'For instance, "______" (Text #, line #).' },
    { stem: 'Text # introduces the idea that "______" (line #).' },
    { stem: 'placeholder_someone expresses concern that "______" (Text #, line #).' },
    { stem: 'placeholder_someone advocates for this: "______" (Text #, line #).' },
    { stem: 'placeholder_someone insists, "______" (Text #, line #).' },
    { stem: 'Evidence like “___” supports my stance (Text #, line #).' },
    { stem: 'placeholder_someone reminds us that "______" (Text #, line #).' },
    { stem: 'The author of Text # asserts that “__” (line #).' },
    { stem: 'As evidenced by placeholder_evidence~type, “______” (Text #, line #).'},
    { stem: 'placeholder_someone complains that "______" (Text #, line #).' },
    { stem: 'placeholder_someone points out, "______" (Text #, line #).' },
    { stem: 'For confirmation of this argument, notice that “____” (Text #, line #).' },
    { stem: 'placeholder_someone worries that "______" (Text #, line #).' },
    { stem: 'placeholder_someone endorses the idea because "______" (Text #, line #).' },
    { stem: 'It is important to keep in mind that “______” (Text, #, line #).' },
    { stem: 'placeholder_someone cites the fact that "______" (Text #, line #).' },
    { stem: 'placeholder_someone provides the following justification: "______" (Text #, line #).' },
    { stem: 'It is difficult to argue with facts such as “____” (line #).' },
    { stem: 'placeholder_someone warns that "______" (Text #, line #).' },
    { stem: 'A powerful supportive point is that "______" (Text #, line #).' },
    { stem: 'placeholder_someone maintains that "______" (Text #, line #).' }
];

const counterQuoteStems = [
    { stem: 'A naysayer might suggest, "______________" (Text #, line #).' },
    { stem: 'Opponents might argue that "______________" (Text #, line #).' },
    { stem: 'Some people are swayed by evidence such as this: “______” (Text #, line #). '},
    { stem: 'Dissenters would declare that “______” (Text #, line #).' },
    { stem: 'Admittedly, many argue that “______” (Text #, line #). '},
    { stem: 'The opposition might respond, “______” (Text #, line #).' },
    { stem: 'Adversaries are quick to note that “_______” (Text #, line #).' },
    { stem: 'Some might disagree, pointing out that "______________" (Text #, line #).' },
    { stem: 'One interesting but ultimately (( pick one: false / weak / misleading )) point is that “____” (Text #, line #).' },
    { stem: 'Critics of this view often claim that "______________" (Text #, line #).' }
];

const spacesCheckStep: Step = { 
  id: 'spaces_check', 
  title: 'Spaces', 
  instruction: 'Add a space AFTER each of the highlighted marks.' 
};

const capitalizationCheckStep: Step = { 
  id: 'capitalization_check', 
  title: 'Capitalization', 
  instruction: 'All complete sentences start with a capital letter. Check whether you need to capitalize any of these letters.\n\nIf you skip this step, the other checking steps may not work correctly.' 
};

const flowCheckStep: Step = { 
  id: 'flow_check', 
  title: 'Check the Flow', 
  instruction: 'Look for the arrow. Do you need to add a transition after the arrow to help the yellow sentence connect to the sentence before it?' 
};
const repetitionCheckStep: Step = { id: 'repetition_check', title: 'Check for Repetitiveness', instruction: 'Let\'s check your draft for words that are repeated too often.' };
const argumentativeCheckStep: Step = { id: 'argumentative_check', title: 'Check Quotation Marks and Citations', instruction: 'Check that you have quotation marks before AND after every quote you used, and check that you cited where each quote came from.' };

const checkingSequence = [spacesCheckStep, capitalizationCheckStep, argumentativeCheckStep, flowCheckStep, repetitionCheckStep];

export const standardEvidence3Steps: Step[] = [
    { id: 'evidence3', title: 'Introduce Evidence #3', instruction: 'Introduce your third piece of evidence.', revisionQuestions: ["Does the whole sentence, including your introduction starter, make sense and flow?", "Does this evidence directly support your reason? Does it fit in this paragraph or should it move?", "Is this in the right spot WITHIN the paragraph? If you made it the first or second quote instead, would that make more sense?", "Check the text. Did you write the quote exactly as it is in the text?", "Is this a long quote? Could you cut some words and replace them with an ellipsis?", "Did you add the citation in the right spot?"], acronymLetter: 'I', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some more quote introductions", stems: standardQuoteStems } ] },
    { id: 'analyze3', title: 'Analyze Evidence #3', instruction: 'Analyze this third piece of evidence.', stepType: 'analysis', revisionQuestions: ["So what? Did you explain why this matters?", "Could you connect this quote better to your topic sentence?", "Is anything in the quote or your explanation unclear or hard to understand? Try a 'clarify' sentence starter if so.", "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?", "Something can be obvious to us but not to others. Is there anything you need to spell out, like why something is good or bad?"], acronymLetter: 'D', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
];

export const counterEvidence3Steps: Step[] = [
    { id: 'evidence_counter_3', title: 'Introduce Counter-Evidence #3', instruction: 'Introduce a third piece of evidence for the other side.', revisionQuestions: ["Is it clear that this is what the OTHER side believes?", "Did you include an accurate citation of the source?", "Are you positive you understood the quote correctly? If you are unsure, get support so you can be confident this really is a counterargument.", "Does your evidence introduction repeat one you already used? If so, change it to keep things interesting."], acronymLetter: 'I', acronymTooltip: 'Important evidence for the other side', suggestions: [{ purpose: "Some counterargument quote introductions", stems: counterQuoteStems }] },
    { id: 'rebuttal_3', title: 'Rebut Evidence #3', stepType: 'rebuttal', instruction: 'Knock down this third point.', revisionQuestions: rebuttalRevisionQuestions, acronymLetter: 'D', acronymTooltip: 'Detailed explanation (Rebuttal)', suggestions: rebuttalSuggestions },
];

export const mixedStandardEvidence1: Step[] = [
    { id: 'evidence1', title: 'Introduce Evidence #1', instruction: 'Introduce your first piece of evidence.', revisionQuestions: ["Does the whole sentence, including your introduction starter, make sense and flow?", "Does this evidence directly support your reason? Does it fit in this paragraph or should it move?", "Is this the best quote to put first in the paragraph? Could it make sense to switch it with another quote/analysis section?", "Check the text. Did you write the quote exactly as it is in the text?", "Is this a long quote? Could you cut some words and replace them with an ellipsis?", "Did you add the citation  in the right spot?"], acronymLetter: 'I', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some quote introductions", stems: standardQuoteStems } ] },
    { id: 'analyze1', title: 'Analyze Evidence #1', instruction: 'Analyze it.', stepType: 'analysis', revisionQuestions: ["So what? Did you explain why this matters?", "Did you connect this to your claim?", "Did you connect this to your reason?",  "Is anything in the quote or your explanation unclear or hard to understand? Try a 'clarify' sentence starter if so.", "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?", "Something can be obvious to us but not to others. Is there anything you need to spell out, like why something is good or bad?", "Could you help the reader understand the evidence better by giving examples or comparing it to something?"], acronymLetter: 'D', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
];

export const mixedCounterEvidence1: Step[] = [
    { id: 'evidence_counter_1', title: 'Introduce Counter-Evidence #1', instruction: 'Introduce evidence for the other side.', revisionQuestions: ["Did you make it clear that this is the other side's view?", "Are you sure you understood the quote right, and it really is from the other side?", "Does this counterargument have something to do with the rest of this paragraph, or should you move it?", "Is your citation correct?", ], acronymLetter: 'I', acronymTooltip: 'Important evidence (for the other side)', suggestions: [{ purpose: "Counter-evidence introductions", stems: counterQuoteStems }] },
    { id: 'rebuttal_1', title: 'Rebuttal #1', stepType: 'rebuttal', instruction: 'Explain why this point is wrong or weak.', revisionQuestions: rebuttalRevisionQuestions, acronymLetter: 'D', acronymTooltip: 'Detailed explanation (Rebuttal)', suggestions: rebuttalSuggestions },
];

export const mixedStandardEvidence2: Step[] = [
    { id: 'evidence2', title: 'Introduce Evidence #2', instruction: 'Introduce your second piece of evidence.', revisionQuestions: ["Is this evidence different from the first piece? Does it add something new even though they are connected?", "Does the whole sentence, including your introduction starter, make sense and flow?", "Could readers understand the first quote better if this quote + analysis section came before it instead?", "Check the text. Did you write the quote exactly as it is in the text?", "Is this a long quote? Could you cut some words and replace them with an ellipsis?", "Did you add the citation  in the right spot?"], acronymLetter: '', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some more quote introductions", stems: standardQuoteStems } ] },
    { id: 'analyze2', title: 'Analyze Evidence #2', instruction: 'Analyze it.', stepType: 'analysis', revisionQuestions: ["So what? Did you explain why this matters?", "Did you connect this to your claim?", "Did you connect this to your reason?",  "Is anything in the quote or your explanation unclear or hard to understand? Try a 'clarify' sentence starter if so.", "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?", "Something can be obvious to us but not to others. Is there anything you need to spell out, like why something is good or bad?", "Could you help the reader understand the evidence better by giving examples or comparing it to something?", "Did you explain the significance of this detail?", "Is it clear how it supports your reason?"], acronymLetter: '', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
];

export const mixedCounterEvidence2: Step[] = [
    { id: 'evidence_counter_2', title: 'Introduce Counter-Evidence #2', instruction: 'Introduce a second piece of evidence for the other side.', revisionQuestions: ["Does this state a specific argument from the other side?", "Did you make it obvious this is NOT your side, from how you introduced it?", "Is this argument made by a specific group or organization (like parents, doctors, students, the government, the ACLU...)? You can mention that if so.", "Is your citation correct?"], acronymLetter: '', acronymTooltip: 'Important evidence (for the other side)', suggestions: [{ purpose: "Counter-evidence introductions", stems: counterQuoteStems }] },
    { id: 'rebuttal_2', title: 'Rebuttal #2', stepType: 'rebuttal', instruction: 'Explain why this second point is also incorrect.', revisionQuestions: rebuttalRevisionQuestions, acronymLetter: '', acronymTooltip: 'Detailed explanation (Rebuttal)', suggestions: rebuttalSuggestions },
];

export const mixedForceCounterSteps: Step[] = [
    { id: 'evidence_counter_forced', title: 'Introduce Counter-Evidence', instruction: 'Introduce a piece of evidence for the other side.', revisionQuestions: ["Did you use words to make it clear this is NOT your side?", "Did you present the counterargument fairly? Don't twist their words or make their idea seem dumber than it really is.", "Is this evidence related to the topic sentence and the point of the paragraph?", "Does the whole sentence flow like a regular sentence, including both the introduction and the quote?", "Is your citation correct and in the right spot?"], acronymLetter: 'I', acronymTooltip: 'Important evidence (for the other side)', suggestions: [{ purpose: "Counter-evidence introductions", stems: counterQuoteStems }] },
    { id: 'rebuttal_forced', title: 'Rebuttal', stepType: 'rebuttal', instruction: 'Explain why this point is wrong or weak.', revisionQuestions: rebuttalRevisionQuestions, acronymLetter: 'D', acronymTooltip: 'Detailed explanation (Rebuttal)', suggestions: rebuttalSuggestions },
];

const sharedBody3TopicSentenceSteps = [
    { id: 'topic_sentence', title: 'Topic Sentence', instruction: 'Start with a topic sentence for your third reason.', revisionQuestions: ["Does this introduce a brand new reason that is different from other paragraphs?", "Is the topic sentence clear and strong?", "Do you need to split up the sentence because you started putting in too many details, such as quotes?"], acronymLetter: 'T', acronymTooltip: 'Topic introduction', suggestions: [{ purpose: "Topic sentence examples", stems: [ 
        { stem: "A third reason placeholder_topic is ((pick one: harmful / helpful / unhelpful / healthy / unhealthy / useful / useless / necessary / unnecessary / the right move / the wrong move)) is ____." },
        { stem: "In addition to previous points, placeholder_claim is true because placeholder_reason." },
        { stem: "Last but not least, placeholder_reason makes it clear that placeholder_claim."},
        { stem: "Finally, we must consider how placeholder_topic is ((pick one: harmful / helpful / unhelpful / healthy / unhealthy / useful / useless / necessary / unnecessary / the right move / the wrong move)) due to ____." }
    ] }] }
];

export const thirdReasonSteps: Step[] = [
    ...sharedBody3TopicSentenceSteps,
    { id: 'evidence1', title: 'Introduce Evidence #1', instruction: 'Introduce your first piece of evidence.', revisionQuestions: ["Is the citation accurate and in the right spot?", "Did you introduce the quote smoothly?", "Does the whole sentence, including your introduction starter, make sense and flow?", "Does this evidence directly support your reason? Does it fit in this paragraph or should it move?", "Is this the best quote to put first in the paragraph? Could it make sense to switch it with another quote/analysis section?", "Check the text. Did you write the quote exactly as it is in the text?", "Is this a long quote? Could you cut some words and replace them with an ellipsis?"], acronymLetter: 'I', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some quote introductions", stems: standardQuoteStems } ] },
    { id: 'analyze1', title: 'Analyze Evidence #1', instruction: 'Analyze it.', stepType: 'analysis', revisionQuestions: ["So what? Why does this specific evidence matter?", "Did you connect it back to the reason in your topic sentence?", "Is anything in the quote or your explanation unclear or hard to understand? Try a 'clarify' sentence starter if so.", "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?", "Something can be obvious to us but not to others. Is there anything you need to spell out, like why something is good or bad?"], acronymLetter: 'D', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
    { id: 'evidence2', title: 'Introduce Evidence #2', instruction: 'Introduce your second piece of evidence.', revisionQuestions: ["Is this evidence different from the first piece? Does it add something new even though they are connected?", "Does the whole sentence, including your introduction starter, make sense and flow?", "Could readers understand the first quote better if this quote + analysis section came before it instead?", "Check the text. Did you write the quote exactly as it is in the text?", "Is this a long quote? Could you cut some words and replace them with an ellipsis?", "Did you add the citation  in the right spot?", ], acronymLetter: '', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some more quote introductions", stems: standardQuoteStems } ] },
    { id: 'analyze2', title: 'Analyze Evidence #2', instruction: 'Analyze this second piece of evidence.', stepType: 'analysis', revisionQuestions: ["So what? Why does this specific evidence matter?", "Did you connect it back to the reason in your topic sentence?", "Did you comment on what has happened or what might happen because of this?", "Is the analysis deep enough for someone else to understand your full thought process?", "Is anything in the quote or your explanation unclear or hard to understand? Try a 'clarify' sentence starter if so.", "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?"], acronymLetter: '', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
    { id: 'check_more_evidence_standard', title: 'More Evidence?', instruction: 'Do you want to add more evidence?', isCheckMoreEvidenceStep: true, moreEvidenceType: 'standard' },
    { id: 'conclusion_sentence', title: 'Concluding Sentence', instruction: 'Start with a transition, then restate your topic sentence in new words.', revisionQuestions: ["Did you avoid using the exact same words as your topic sentence?", "Is there a clear transition word or phrase at the start, with a comma after it?", "Does this give a sense of wrapping things up?"], stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End', suggestions: conclusionSentenceSuggestions },
    ...checkingSequence
];

export const mixedBody3Steps: Step[] = [
    ...sharedBody3TopicSentenceSteps,
    { id: 'mixed_evidence_choice_1', title: 'Evidence #1 Choice', instruction: 'Will you add evidence for your side or for the counterargument next?', acronymLetter: 'I', acronymTooltip: 'Important Evidence' },
    { id: 'mixed_evidence_choice_2', title: 'Evidence #2 Choice', instruction: 'Will you add evidence for your side or for the counterargument next?', acronymLetter: '', acronymTooltip: 'Important Evidence' },
    { id: 'check_mixed_evidence_final', title: 'More Evidence?', instruction: 'Do you want to add another piece of evidence?', acronymLetter: '' },
    { id: 'check_mixed_force_counter', title: 'Include Counterargument?', instruction: 'Strengthen your essay with a counterargument.', acronymLetter: '' },
    { id: 'conclusion_sentence', title: 'Concluding Sentence', instruction: 'Conclude the paragraph, reinforcing your reason.', revisionQuestions: ["Did you reinforce your reason clearly?", "Is there a strong closing thought?", "Did you avoid using the exact same wording as your topic sentence?", "Does the sentence reflect details from the paragraph without getting into them too deeply?"], stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End', suggestions: conclusionSentenceSuggestions },
    ...checkingSequence
];

export const counterArgumentSteps: Step[] = [
    { id: 'topic_sentence', title: 'Topic Sentence', instruction: 'Start by stating the opposing view, meaning the side you are NOT on.', revisionQuestions: ["Is it clear that this is the side you DISAGREE with?", "Is the counterargument stated clearly?", "Did you keep it short and general? If you included details or quotes, split up the sentence."], acronymLetter: 'T', acronymTooltip: 'Topic introduction', suggestions: [{ purpose: "Counter-argument topic sentences", stems: [ 
        { stem: "Some people argue that placeholder_counterargument." },
        { stem: "The opposing view suggests that placeholder_counterargument." },
        { stem: "It is often claimed by others that placeholder_counterargument." },
        { stem: "A common argument against this position is that placeholder_counterargument." }
    ] }] },
    { id: 'evidence_counter_1', title: 'Introduce Counter-Evidence #1', instruction: 'Introduce a piece of evidence that supports the opposing view.', revisionQuestions: ["Did you pick believable, solid evidence for the other side?", "Did you make sure that the evidence really is for the other side? Check any words you aren't sure of.", "Does a specific person, group, or organization believe in this? You can mention that if so.", "Did you cite the source?"], acronymLetter: 'I', acronymTooltip: 'Important evidence (for the other side)', suggestions: [{ purpose: "Counter-evidence introductions", stems: counterQuoteStems }] },
    { id: 'rebuttal_1', title: 'Rebuttal #1', stepType: 'rebuttal', instruction: 'Now, explain why this point is wrong or weak (rebuttal).', revisionQuestions: rebuttalRevisionQuestions, acronymLetter: 'D', acronymTooltip: 'Detailed explanation (Rebuttal)', suggestions: rebuttalSuggestions },
    { id: 'evidence_counter_2', title: 'Introduce Counter-Evidence #2', instruction: 'Introduce a second piece of evidence for the opposing view.', revisionQuestions: ["Is this a different idea from the first piece of evidence?", "Did you make sure that the evidence really is for the other side? Check any words you aren't sure of.", "Does a specific person, group, or organization believe in this? You can mention that if so.", "Did you use a correct, accurate citation?", "Does this evidence make sense as the second piece, or do you want to switch it with the first evidence?"], acronymLetter: '', acronymTooltip: 'Important evidence (for the other side)', suggestions: [{ purpose: "Counter-evidence introductions", stems: counterQuoteStems }] },
    { id: 'rebuttal_2', title: 'Rebuttal #2', stepType: 'rebuttal', instruction: 'Explain why this second point is also incorrect.', revisionQuestions: rebuttalRevisionQuestions, acronymLetter: '', acronymTooltip: 'Detailed explanation (Rebuttal)', suggestions: rebuttalSuggestions },
    { id: 'check_more_evidence_counter', title: 'More Evidence?', instruction: 'Do you want to add more evidence?', isCheckMoreEvidenceStep: true, moreEvidenceType: 'counter' },
    { id: 'conclusion_sentence_counter', title: 'Concluding Sentence', instruction: 'Wrap up by reinforcing your own claim.', revisionQuestions: ["Does this end on a strong note for YOUR side?", "Did you avoid seeming like you believe in both sides?", "Is the connection back to your thesis clear?"], stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End (Bring it back to your side)', suggestions: counterConclusionSuggestions },
    ...checkingSequence
];

export const mixedBody1Steps: Step[] = [
    { id: 'topic_sentence', title: 'Topic Sentence', instruction: 'Start with a topic sentence for your first reason.', revisionQuestions: ["Did you use a transition word or phrase that makes sense for a first paragraph?", "Is your first reason stated clearly?", "Does the reason come from your thesis statement?", "Did you make sure you used different wording from your thesis (even if you reused a key word oro two)?", "Check that you don't have details, like quotes, in this sentence. If you do, split it up."], acronymLetter: 'T', acronymTooltip: 'Topic introduction', suggestions: [{ purpose: "Topic sentence examples", stems: [ 
        { stem: "One reason to believe placeholder_claim is that placeholder_reason." },
        { stem: "In support of this claim, it is clear that placeholder_topic is ((pick one: harmful / helpful / useful / useless / necessary / unnecessary)) because ____." },
        { stem: "The most significant reason why placeholder_topic is ((pick one: harmful / helpful / useful / useless / necessary / unnecessary)) involves ____." }
    ] }] },
    { id: 'mixed_evidence_choice_1', title: 'Evidence #1 Choice', instruction: 'Will you add evidence for your side or for the counterargument next?', acronymLetter: 'I', acronymTooltip: 'Important Evidence' },
    { id: 'mixed_evidence_choice_2', title: 'Evidence #2 Choice', instruction: 'Will you add evidence for your side or for the counterargument next?', acronymLetter: '', acronymTooltip: 'Important Evidence' },
    { id: 'check_mixed_evidence_final', title: 'More Evidence?', instruction: 'Do you want to add another piece of evidence?', acronymLetter: '' },
    { id: 'check_mixed_force_counter', title: 'Include Counterargument?', instruction: 'Strengthen your essay with a counterargument.', acronymLetter: '' },
    { id: 'conclusion_sentence', title: 'Concluding Sentence', instruction: 'Conclude the paragraph, reinforcing your reason.', revisionQuestions: ["Did you use a conclusive transition word or phrase?", "Did you reinforce your reason clearly?", "Is there a strong closing thought that connects to your thesis?", "Does your sentence reflect the rebuttal and analysis from your paragraph?"], stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End', suggestions: conclusionSentenceSuggestions },
    ...checkingSequence
];

export const mixedBody2Steps: Step[] = [
    { id: 'topic_sentence', title: 'Topic Sentence', instruction: 'Start with a topic sentence for your second reason.', revisionQuestions: ["Did you start with a transition word or phrase that makes sense for a second body paragraph?", "Is your second reason stated clearly?", "Is the reason different from the first paragraph's reason?", "Did you use different wording from the thesis statement, even if you repeated a key word or two?", "Check that the sentence doesn't sound too similar to the first paragraph's topic sentence. That gets boring.", "Check that you did not include details like quotes in this first sentence. Split it up if you did."], acronymLetter: 'T', acronymTooltip: 'Topic introduction', suggestions: [{ purpose: "Topic sentence examples", stems: [ 
        { stem: "A second reason to agree that placeholder_claim is placeholder_reason." },
        { stem: "Furthermore, placeholder_topic proves to be ((pick one: the right choice / the wrong choice)) in that ____." },
        { stem: "Another point to consider in support of placeholder_topic is placeholder_reason because ____." }
    ] }] },
    { id: 'mixed_evidence_choice_1', title: 'Evidence #1 Choice', instruction: 'Will you add evidence for your side or for the counterargument next?', acronymLetter: 'I', acronymTooltip: 'Important Evidence' },
    { id: 'mixed_evidence_choice_2', title: 'Evidence #2 Choice', instruction: 'Will you add evidence for your side or for the counterargument next?', acronymLetter: '', acronymTooltip: 'Important Evidence' },
    { id: 'check_mixed_evidence_final', title: 'More Evidence?', instruction: 'Do you want to add another piece of evidence?', acronymLetter: '' },
    { id: 'check_mixed_force_counter', title: 'Include Counterargument?', instruction: 'Strengthen your essay with a counterargument.', acronymLetter: '' },
    { id: 'conclusion_sentence', title: 'Concluding Sentence', instruction: 'Conclude the paragraph, reinforcing your reason.', revisionQuestions: ["Did you restate your point using fresh wording?", "Does it connect back to your main claim?", "Does the sentence reflect the rebuttal and analysis you did in this paragraph?", "Does it set up the reader for the next paragraph without giving away details?", "Is there a sentence you can add before it that better connects the evidence in the paragraph?"], stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End', suggestions: conclusionSentenceSuggestions },
    ...checkingSequence
];

export const content: Record<ParagraphType, ParagraphContent> = {
  introduction: {
    title: 'Introduction Paragraph',
    steps: [
      { id: 'hook', title: 'Hook Your Reader', instruction: "Let's start with a hook to grab your reader's attention. A good hook makes someone want to keep reading.", revisionQuestions: ["Is your hook interesting? Would it grab YOUR attention?", "Does the hook transition smoothly into the next sentence, or do you need to extend the hook with another sentence or two?", "Can you delete any words to make the hook shorter and snappier?", "Does the hook clearly relate to your essay topic?"], acronymLetter: 'A', acronymTooltip: 'Attention getter (hook)', suggestions: [ { purpose: "Ask an interesting question", stems: [{ stem: "What if the world placeholder_did~something?" }, { stem: "Have you ever considered ___?" }, { stem: "Where should we draw the line between ___ and ___?" }, { stem: "When they hear placeholder_topic, most people think ___, but is that really true?" }] }, { purpose: "Make a strong statement", stems: [{ stem: "___ does more harm than good." }, { stem: "It's not about ___, it's about ___." }, { stem: "___ will never happen unless ___." }] }, { purpose: "Use a surprising fact or statistic", stems: [{ stem: "Shocking though it may seem, placeholder_number % of people ___." }, { stem: "Nearly placeholder_number % of ___ will never ___." }, { stem: "Each year, over placeholder_number people will ___." }] }, { purpose: "Tell a mini-story (anecdote)", stems: [{ stem: "One day, I..." }, { stem: "The first time I..." }, { stem: "I can still remember the exact moment when..." }] }, { purpose: "Describe the current situation or an imagined future", stems: [{ stem: "Imagine a world where ___." }, { stem: "Wouldn't it be nice if ___?" }, { stem: "Picture this: ___." }] } ] },
      { id: 'bridge_background', title: 'Bridge Part 1: Background Info', instruction: "Great start. Now, let's build the bridge to your thesis. First, provide some necessary background information. What does your reader need to know to understand the topic?", revisionQuestions: ["Is the background info relevant to your argument? Is any important history missing?", "Did you define key terms so that the reader knows what you are really arguing?", "Did you select background information with your claim in mind? Are there any facts your readers need to know about your topic so that they will believe you?"], acronymLetter: 'B', acronymTooltip: 'Bridge / background', suggestions: [ { purpose: "Give background information", stems: [ { stem: "The definition of placeholder_topic is ___." }, { stem: "placeholder_topic means ___." }, { stem: "The history of placeholder_topic includes ___." }, { stem: "Over time, ___.", note: "State how something has changed or stayed the same over the years." }, { stem: "It is vital to remember that ___.", note: "State an important fact about the topic." } ] } ] },
      { id: 'bridge_debate', title: 'Bridge Part 2: Sum Up the Debate', instruction: "Next, identify the topic that people are arguing about; point out what is being debated.", revisionQuestions: ["Is it clear exactly what people are arguing about?", "Did you stay on topic? The debate should basically be a restatement of the essay question if there was one.", "Did you use a word like 'dispute,' 'controversial,' or 'debate'?", "Did you keep it general in this sentence? For example, 'ongoing dispute over school uniforms,' not 'some believe schools should require uniforms.'"], acronymTooltip: 'Bridge / background', suggestions: [ { purpose: "Sum up the debate", stems: [ { stem: "In conversations about placeholder_topic, a noteworthy dispute is ___." }, { stem: "In the field of placeholder_topic, there is dissension over ___." }, { stem: "In discussions of placeholder_topic, a perennial debate has been ___." }, { stem: "Recently, everyone is asking if placeholder_claim or placeholder_counterclaim." }, { stem: "For those interested in placeholder_topic, an important question is: placeholder_restate~the~question." }, { stem: "There has been an ongoing debate about whether placeholder_claim." }, { stem: "Recently, controversy has sprung up about placeholder_topic." } ] } ] },
      { id: 'bridge_counter', title: 'Bridge Part 3: Introduce the Counterargument', instruction: "Now, specifically introduce the side you're going to argue against. What is their main claim?", revisionQuestions: ["Did you present the other side's claim fairly?", "Did you use words to make it clear that this is the view you will DISAGREE with?", "Did you give a specific reason or argument from the other side?", "Do you want to BRIEFLY rebut the argument before moving onto your thesis? Remember not to get too detailed in the introduction."], acronymTooltip: 'Bridge / background', suggestions: [ { purpose: "Introduce the counterargument", stems: [{ stem: "A common misconception is that placeholder_counterclaim. Many people misunderstand placeholder_topic and therefore believe ___." }, { stem: "One common stance is placeholder_counterclaim. Advocates of this argument point out that ___." }, { stem: "There are those who feel placeholder_counterclaim because ___." }, { stem: "Some insist placeholder_counterclaim, based on reasons like ___." }] } ] },
      { id: 'thesis', title: 'State Your Thesis', instruction: "Perfect. It's time for the most important sentence: your thesis statement. This is where you state your claim and your main reasons.", revisionQuestions: ["Does your thesis statement answer the essay prompt?", "Are your claim and your two (or three) reasons clearly stated?", "Did you put your reasons in the same order as you did in your body paragraphs?"], acronymLetter: 'C', acronymTooltip: 'Claim (thesis statement)', suggestions: [ { purpose: "Transition (Agreement)", stems: [{ stem: "Taking all evidence into consideration, placeholder_thesis~statement." }, { stem: "Thus, placeholder_thesis~statement." }, { stem: "Hence, the evidence clearly demonstrates that placeholder_thesis~statement." }, { stem: "Consequently, the evidence strongly suggests placeholder_thesis~statement." }] }, { purpose: "Transition (Disagreement)", stems: [{ stem: "In fact, however, placeholder_thesis~statement." }, {stem: "Nevertheless, the facts clearly show that placeholder_thesis~statement." }, {stem: "Although it may not be a popular opinion, the facts are that placeholder_thesis~statement." }, {stem: "Yet, the contrary is true: placeholder_thesis~statement." }] } ] },
      ...checkingSequence
    ],
  },
  body1: {
    title: 'Body Paragraph 1 (Reason 1)',
    initialQuestion: { prompt: "For this first body paragraph, do you want to focus only on your side, or do you want to include a relevant counterargument?", options: [ { key: 'focus', label: 'Just focus on my side (standard)' }, { key: 'counter', label: 'Mix in a counterargument (challenge)' } ] },
    steps: [
      { id: 'topic_sentence', title: 'Topic Sentence', instruction: 'Start with a topic sentence. This should state the main reason this paragraph will cover.', revisionQuestions: ["Did you use a transition word or phrase that makes sense for a first paragraph?", "Is your first reason stated clearly?", "Does the reason come from your thesis statement?", "Did you make sure you used different wording from your thesis (even if you reused a key word oro two)?", "Check that you don't have details, like quotes, in this sentence. If you do, split it up."], acronymLetter: 'T', acronymTooltip: 'Topic introduction', suggestions: [{ purpose: "Topic sentence examples", stems: [ 
        { stem: "One reason placeholder_topic is ((pick one: harmful / helpful / useful / useless / necessary / unnecessary)) is ____." },
        { stem: "In support of this claim, it is clear that placeholder_topic since placeholder_reason." },
        { stem: "The most significant reason for placeholder_topic is placeholder_reason." }
      ] }] },
      { id: 'evidence1', title: 'Introduce Evidence #1', instruction: 'Introduce your first piece of evidence to support your topic sentence. Use your own words to introduce the quote. Cite the quote\'s text and line number.', revisionQuestions: ["Did you use a transition so this sentence flows from the topic sentence?", "Is this evidence clearly related to the reason in the topic sentence?", "Is the quote integrated into your own sentence so that the whole thing flows smoothly?", "Could the quote be shorter without losing important details? Use ... to replace any deleted words.", "Are any terms unclear in the quote, now that it's out of context? You can add clarifications in brackets. For example, 'He [the mayor] said...'", "Did you use an accurate citation in the right place?"], acronymLetter: 'I', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some quote introductions", stems: standardQuoteStems } ] },
      { id: 'analyze1', title: 'Analyze Evidence #1', instruction: "Don't just drop the evidence! Analysis time! How will you help your reader understand your point?", revisionQuestions: ["So what? Did you explain why this matters?", "Could you connect this quote better to your topic sentence to prove how it shows the reason and the claim?", "Is anything in the quote or your explanation unclear or hard to understand? Try a 'clarify' sentence starter if so.", "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?", "Something can be obvious to us but not to others. Is there anything you need to spell out, like why something is good or bad?"], stepType: 'analysis', acronymLetter: 'D', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
      { id: 'evidence2', title: 'Introduce Evidence #2', instruction: 'Introduce your second piece of evidence.', revisionQuestions: ["Is this evidence different enough from the first, but still related to the reason?", "Did you use a transition so this sentence flows from the last sentence and is clearly an additional detail?", "Is the quote integrated into your own sentence so that the whole thing flows smoothly?", "Could the quote be shorter without losing important details? Use ... to replace any deleted words.", "Are any terms unclear in the quote, now that it's out of context? You can add clarifications in brackets. For example, 'He [the mayor] said...'", "Did you use an accurate citation in the right place?"], acronymLetter: '', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some more quote introductions", stems: standardQuoteStems } ] },
      { id: 'analyze2', title: 'Analyze Evidence #2', instruction: 'Analyze this second piece of evidence. How do you want to break it down?', stepType: 'analysis', revisionQuestions: ["Did you draw a clear conclusion?", "Did you explain the importance of this detail?", "Did you keep your analysis related to the reason in your topic sentence?", "Did you avoid repeating yourself too heavily from your other analysis?", "Is anything in the quote or your explanation unclear or hard to understand? Try a 'clarify' sentence starter if so.", "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?", "Something can be obvious to us but not to others. Is there anything you need to spell out, like why something is good or bad?"], acronymLetter: '', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
      { id: 'check_more_evidence_standard', title: 'More Evidence?', instruction: 'Do you want to add more evidence?', isCheckMoreEvidenceStep: true, moreEvidenceType: 'standard' },
      { id: 'conclusion_sentence', title: 'Concluding Sentence', instruction: 'Start with a transition, then restate your topic sentence in new words.', revisionQuestions: ["Did you use different wording than the topic sentence?", "Is there a strong connection back to the main point?", "Does it flow well from the sentence before it, or do you need to add another sentence to get from one to the other?", "Is there an appropriate ending transition word or phrase at the start with a comma after it?"], stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End', suggestions: conclusionSentenceSuggestions },
      ...checkingSequence
    ],
  },
  body2: {
    title: 'Body Paragraph 2 (Reason 2)',
    initialQuestion: { prompt: "For your second body paragraph, will you focus on your side or bring in a counterargument?", options: [ { key: 'focus', label: 'Just focus on my side (standard)' }, { key: 'counter', label: 'Mix in a counterargument (challenge)' } ] },
    steps: [
       { id: 'topic_sentence', title: 'Topic Sentence', instruction: 'Start with a topic sentence for your second reason.', revisionQuestions: ["Did you introduce your second reason clearly?", "Did you use a transition word or phrase that goes with a second paragraph, like 'Moreover,' 'Also,' 'In addition,' or 'A second reason'??", "Did you say the reason in a new way than you did in your thesis statement? (Exact repetition gets boring, but reusing key words is fine.)", "Did you keep it short and general, or did you include detail or quotes? If you did, split the sentence so that the topic sentence comes first, then a new sentence with details."], acronymLetter: 'T', acronymTooltip: 'Topic introduction', suggestions: [{ purpose: "Topic sentence examples", stems: [ 
        { stem: "A second reason placeholder_topic is ((pick one: harmful / helpful / useful / useless / necessary / unnecessary)) is ____." },
        { stem: "Furthermore, placeholder_topic proves to be ((pick one: the right choice / the wrong choice)) in that ____." },
        { stem: "Another point to consider in support of placeholder_topic is placeholder_reason because ____." }
       ] }] },
      { id: 'evidence1', title: 'Introduce Evidence #1', instruction: 'Introduce your first piece of evidence.', revisionQuestions: ["Is the quote accurate?", "Did you use a transition so this sentence flows from the topic sentence?", "Is this evidence clearly related to the reason in the topic sentence?", "Is the quote integrated into your own sentence so that the whole thing flows smoothly?", "Could the quote be shorter without losing important details? Use ... to replace any deleted words.", "Are any terms unclear in the quote, now that it's out of context? You can add clarifications in brackets. For example, 'He [the mayor] said...'", "Did you use an accurate citation in the right place?"], acronymLetter: 'I', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some quote introductions", stems: standardQuoteStems } ] },
      { id: 'analyze1', title: 'Analyze Evidence #1', instruction: 'Analyze it.', stepType: 'analysis', revisionQuestions: ["So what? Did you explain why this matters?", "Could you connect this quote better to your topic sentence to prove how it shows the reason and the claim?", "Is anything in the quote or your explanation unclear or hard to understand? Try a 'clarify' sentence starter if so.", "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?", "Something can be obvious to us but not to others. Is there anything you need to spell out, like why something is good or bad?"], acronymLetter: 'D', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
      { id: 'evidence2', title: 'Introduce Evidence #2', instruction: 'Introduce your second piece of evidence.', revisionQuestions: ["Is this evidence strong?", "Is this evidence different enough from the first, but still related to the reason?", "Did you use a transition so this sentence flows from the last sentence and is clearly an additional detail?", "Is the quote integrated into your own sentence so that the whole thing flows smoothly?", "Could the quote be shorter without losing important details? Use ... to replace any deleted words.", "Are any terms unclear in the quote, now that it's out of context? You can add clarifications in brackets. For example, 'He [the mayor] said...'", "Did you use an accurate citation in the right place?"], acronymLetter: '', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some more_quote introductions", stems: standardQuoteStems } ] },
      { id: 'analyze2', title: 'Analyze Evidence #2', instruction: 'Analyze this second piece of evidence.', stepType: 'analysis', revisionQuestions: ["So what? Why does this specific detail matter?", "Did you connect it to the main point?", "Did you explain the importance of this detail?", "Did you keep your analysis related to the reason in your topic sentence?", "Did you avoid repeating yourself too heavily from your other analysis?", "Is anything in the quote or your explanation unclear or hard to understand? Try a 'clarify' sentence starter if so.", "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?", "Something can be obvious to us but not to others. Is there anything you need to spell out, like why something is good or bad?"], acronymLetter: '', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
      { id: 'check_more_evidence_standard', title: 'More Evidence?', instruction: 'Do you want to add more evidence?', isCheckMoreEvidenceStep: true, moreEvidenceType: 'standard' },
      { id: 'conclusion_sentence', title: 'Concluding Sentence', instruction: 'Start with a transition, then restate your topic sentence in new words.', revisionQuestions: ["Did you restate your claim and reason in a new way?", "Did you use a conclusive transition word or phrase at the start, with a comma after it?", "Does the paragraph feel complete?", "Does the sentence reflect the details and analysis from this paragraph, without being too detailed?"], stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End', suggestions: conclusionSentenceSuggestions },
      ...checkingSequence
    ]
  },
  body3: {
    title: 'Body Paragraph 3 (Counterargument or Reason 3)',
    initialQuestion: { prompt: "Will you write a counterargument paragraph that brings up the other side and knock it down, or will you discuss a third reason?", options: [ { key: 'counter', label: 'Counterargument & rebuttal' }, { key: 'reason', label: 'A third reason' } ] },
    steps: [ { id: 'dynamic_step', title: 'Topic Sentence', instruction: '', isDynamic: true } ]
  },
  conclusion: {
    title: 'Conclusion Paragraph',
    steps: [
      { id: 'restate_claim', title: 'Restate Your Claim', stepType: 'conclusion', instruction: "Let's start your conclusion. First, pick a transition.", revisionQuestions: ["Did you avoid using the exact same wording as your thesis?", "Is your claim still strong and clear?", "Did you use a strong conclusive transition word or phrase at the start, with a comma after it?", "Does the sentence reflect new insights from the body paragraphs without getting too detailed?"], acronymLetter: 'X', acronymTooltip: 'EXplain the thesis again', suggestions: [ { purpose: "Start with a transition", stems: [{ stem: "In the final analysis," }, { stem: "All things considered," }, { stem: "In a word," }, { stem: "Ultimately," }, { stem: "In summary," }] }, { purpose: "Ways to reword your claim", stems: [ { stem: "[bold][italic]Use Synonyms[/italic][/bold]\nFind 2 or 3 important words in your thesis and replace them with different words that mean the same thing.\nlink_thesaurus\n\n[bold]Example:[/bold]\nInstead of saying [color:blue]beneficial[/color], you could say [color:green]valuable[/color] or [color:green]helpful[/color]." }, { stem: "[bold][italic]Switch the Halves[/italic][/bold]\nIf your thesis has two parts (like your claim and your reasons), swap their order.\n\n[bold]Example:[/bold]\n[color:blue]If you wrote:[/color] Reason A and Reason B show that Claim C is true.\n[color:green]Try starting with the claim:[/color] Claim C is definitely true because of Reason A and Reason B." }, { stem: "[bold][italic]Change the Sentence Structure[/italic][/bold]\nIf you used one long sentence, try two shorter ones. Or, use a different connector word (like since, because, or due to)." } ] } ] },
      { id: 'restate_points', title: 'Restate Main Points', stepType: 'conclusion', instruction: "Next, briefly summarize the main reasons from your body paragraphs. Just 1-3 sentences is enough.", revisionQuestions: ["Did you cover all your main reasons and the main rebuttals you made of counterarguments?", "Is it a brief summary, not a whole new paragraph?", "Did you use new wording, or are you repeating yourself too much?"], acronymLetter: 'Y', acronymTooltip: 'Why is your claim true and important?', suggestions: [{ purpose: "Start with a transition", stems: [{ stem: "This is because ..." }, { stem: "In support of that, ..." }, { stem: "In essence, ..." }, { note: "State what your reason was.", stem: "Why? Well, ..." }, { stem: "This is due to the fact that ..." }, { note: "Briefly explain how your main points were connected to each other.", stem: "Together, these points reveal ..." }, { stem: "After all, ..." }] }, { purpose: "Strategies to summarize", stems: conclusionSentenceSuggestions[1].stems }] },
      { id: 'end_with_bang', title: 'End with a Bang!', instruction: "Finally, end with a strong concluding thought. Connect your argument to a larger issue or call your reader to action. Leave them with something to think about!", revisionQuestions: ["Is your final thought memorable?", "Does it leave the reader with a lasting impression?", "Does it feel clearly connected to the topic of your essay?", "Do you think YOU would feel impressed if you read this last line? Would it make you think?", "Shorter can be stronger. Can you delete any words to tighten up the ending?"], acronymLetter: 'Z', acronymTooltip: 'Zing them with a lasting thought', suggestions: [{ purpose: "You may answer a question like: Why does this topic matter? Why does your argument matter? What will happen if people don't listen to you? What will happen if people DO listen to you? What larger issues does this topic connect to?", stems: [{ stem: "Placeholder_topic matters deeply because ___." }, { stem: "The argument above, that placeholder_claim, is just a starting point: placeholder_group~of~people should also work to ___." }, { stem: "May this be a warning to us all: if we do not placeholder_suggested~action, it is likely that placeholder_consequence~or~result." }, { stem: "Placeholder_topic is so important to placeholder_group~of~people because the debate does not end here in the battle for placeholder_big~important~idea." }, { stem: "Anyone who cares about placeholder_big~important~idea can see that our path to protecting it starts with placeholder_claim. " }, { stem: "Unless placeholder_group~of~people devote attention to this issue, it is inevitable that placeholder_consequence~or~result, hurting everyone." }, { stem: "Though this debate may appear trivial compared to other events in the world today, in fact it is just as important because ___."}, { stem: "What will be next, if we make the wrong choice here? Perhaps nothing, but I fear placeholder_consequence~or~result." }, { stem: "Solving this question will be the first step to securing placeholder_big~important~idea once and for all." }, { stem: "By accomplishing this, society takes a great leap toward improving the lives of placeholder_group~of~people everywhere." }, { stem: "I urge that we immediately placeholder_suggested~action so that ___." }, { stem: "The next steps are simple but not easy: ((pick one: we / you / everyone)) must placeholder_suggested~action to make sure that ___." }, { stem: "So the next time you think about ___, remember to placeholder_suggested~action instead." }, { stem: "It is time for placeholder_group~of~people to take placeholder_topic seriously so that all may enjoy placeholder_big~important~idea." }, { stem: "Placeholder_big~important~idea absolutely depends on this choice; after all, ___." }, { stem: "This is not an isolated debate. It is inextricably linked to conversations about placeholder_big~important~topic, because ___." }] }] },
      ...checkingSequence
    ],
  },
};

export const flowCheckQuestions = [
  { question: "Does the yellow sentence add another point?", onlyBody: true, transitions: ["Additionally,", "Furthermore,", "Moreover,", "In addition,", "Also,", "Besides,"] },
  { question: "Does the yellow sentence show contrast or conflict?", transitions: ["However,", "On the other hand,", "In contrast,", "Conversely,", "Nevertheless,", "Still,"] },
  { question: "Does the yellow sentence show a result or effect?", transitions: ["Consequently,", "Therefore,", "As a result,", "Thus,", "Hence,", "Accordingly,"] },
  { question: "Does the yellow sentence give a specific example?", transitions: ["For example,", "For instance,", "Specifically,", "To illustrate,"] },
  { question: "Does the yellow sentence explain something in other words?", transitions: ["In other words,", "That is,", "To put it another way,", "Simply put,"] },
  { question: "Does the yellow sentence show a sequence in time?", transitions: ["First,", "Next,", "Then,", "Finally,", "Afterwards,", "Meanwhile,"] }
];

export const glossary: Record<string, string> = {
    "topic": "Replace with the general subject of the essay (e.g., 'school uniforms' or 'climate change').",
    "claim": "Replace with your opinion that you are trying to prove (e.g., 'schools should require uniforms' or 'AI cannot solve climate change').",
    "counterclaim": "Replace with the other side's opinion (e.g., if your side is 'schools should require uniforms,' the counterclaim is 'schools should not require uniforms.')",
    "thesis": "a sentence or two that states your claim and main reasons",
    "thesis statement": "Replace with a sentence or two that states your side and the reasons you'll focus on.",
    "reason": "Replace with a reason your claim is true. A reason is a main point that is based on more than 1 piece of evidence.",
    "evidence": "facts, quotes, or details from a text that support your reason",
    "analysis": "your explanation of how the evidence supports your reason",
    "counterargument": "Replace with an argument that disagrees with your claim (what the other side says).",
    "rebuttal": "your response to the counterargument, explaining why it is wrong or weak",
    "transition": "a word or phrase that connects ideas smoothly",
    "controversy": "a public disagreement or heated discussion",
    "noteworthy": "interesting, important, or worth noting",
    "dispute": "a disagreement, argument, or debate",
    "eventually": "over a long time, after a while, little by little",
    "ensue": "happen because of, follow.",
    "dissension": "disagreement and debate",
    "perennial": "lasting or existing for a very long time, or coming back again and again",
    "misconception": "a view or opinion that is wrong because it is based on incorrect thinking or understanding",
    "stance": "attitude; opinion; standpoint",
    "thus": "as a result or consequence of that; therefore",
    "acronym": "a shortened version of a phrase that uses the first letter of each word, like NYC (New York City), DOE (Department of Education), etc.",
    "accuracy": "truth; correctness",
    "sprung up": "appeared or developed suddenly",
    "someone": "the author of a text or the speaker of the quote you chose",
    "advocates": "publicly recommends or supports",
    "plausible": "likely or probably true, but not definitely true",
    "flaw": "a mistake, weak spot, or problem in an argument",
    "other idea": "Replace with an idea from an earlier quote.",
    "idea from quote": "Replace with an idea from the quote.",
    "other detail": "Replace with an idea, fact, or statement in an earlier quote.",
    "detail": "Replace with an idea, fact, or statement in the quote.",
    "similar idea": "Replace with a similar idea from this quote you just added.",
    "relevant": "appropriate or connected to the topic",
    "compelling": "convincing or powerful",
    "instance": "example, or a time something happened",
    "case in point": "a strong example",
    "tantamount to": "almost the same as",
    "convey": "communicate or make an idea known",
    "evident": "plain or obvious; clearly seen or understood",
    "apparent": "clear, easy to see",
    "signifies": "means",
     "number": "Replace with a number.",
     "word": "Replace with a word from the quote.",
     "evidently": "clearly, obviously",
     "consequence or result": "Replace with something that happens BECAUSE of the quoted detail. What did/can it cause or lead to?",
     "implicitly": "suggested but not directly stated",
     "why it matters": "Replace with an explanation of why this is a big deal.",
     "group of people": "Replace with a specific group of people (for example, children, veterans, the middle class).",
    "appreciated": "understood, seen for how important it is", 
    "previously": "before, earlier",
    "plainly": "clearly, obviously",
    "urgently": "in a way that needs attention very soon, before other things",
    "outweighing": "being stronger or more important than",
    "outweigh": "be stronger or more important than",
    "objections": "arguments against",
    "in sum": "all in all",
    "hence": "so; therefore",
    "consequently": "because of what has been said; as a result",
    "accordingly": "so; based on that",
    "in essence": "basically",
    "grasp": "get, understand",
    "position": "opinion on an argument",
    "furthermore": "and, plus, also",
    "contradicts": "goes against, says the opposite of",
    "despite": "even though something else made this seem untrue or impossible",
    "overlooks": "does not notice; ignores",
    "unlike": "not similar to; not like",
    "endorses": "supports in a public way",
    "cites": "notes, points out",
    "maintains": "states and keeps stating",
    "naysayer": "person who finds reasons to disagree",
    "unintended": "accidental; not meant to happen",
    "critics": "people who are against something",
    "establish": "prove",
    "indicate": "show",
    "citation": "statement of where evidence came from. Check these examples: The author of Text 2 declares, 'Quote' (line 50). For example, 'Quote' (Text 2, line 50).",
    "rests on": "is based on",
    "evidence type": "Replace with the type of evidence:\n\n[grid][item]• studies[/item][item]• statistics[/item][item]• history[/item][item]• public opinion[/item][item]• polls[/item][item]• photographs[/item][item]• expert testimony[/item][item]• anecdote[/item][item]• prediction[/item][item]• hypothetical situation[/item][/grid]",
    "expert testimony": "Information from a professional with special knowledge, like a doctor explaining an illness or a lawyer explaining a law.",
    "anecdote": "A personal story or example that might only be true for one person or a small group.",
    "hypothetical situation": "An imagined situation used to show what might happen in the future or in a different world.",
    "in the final analysis": "in the end, after thinking through everything",
    "ultimately": "finally, in the end",
    "restate the question": "Replace with the essay question you were given. If you want, change words to make it interesting or make it fit the sentence.", 
    "valid": "true",
    "swayed": "convinced",
    "confirmation": "proof that something is true",
    "inextricably": "connected so tightly that the connection can't be broken",
    "anecdotal": "based on one person or a few people's experiences, and possibly not true for all people",
    "credible": "trustworthy, believable",
    "in contrast to": "different from, not like",
    "did something": "Replace with an action related to your topic. Examples: 'became more fair', 'ended the cycle of ___', 'took ___ seriously', 'stopped ___ing', 'focused on ___' ",
    "ellipsis": "the official name for what we often call 'dot, dot, dot': ...",
    "valuable": "helpful, important",
    "big important idea": "Replace with a big idea that matters to most people, like the environment, education, health, justice, safety, the future, the economy, social relationships, or equality.",
    "suggested action": "Replace with something you believe should be done. (For example, start something, end something, change something, say yes or no to something, focus on something.)",
    "emotion being caused": "Pick one: worrying, upsetting, frustrating, inspiring, comforting, scary, annoying, convincing, unconvincing, etc.",
    "emotion": "Pick one: happy, sad, angry, worried, uncomfortable, confident, convinced, doubtful, etc.",
    "restate key point from quote": "Replace this with the main idea of the quote you just used, but in your own words."
};