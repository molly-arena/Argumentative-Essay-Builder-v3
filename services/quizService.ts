import { ParagraphType } from '../types';

export interface QuizQuestion {
  id: string;
  text: string;
  options: string[];
  correctAnswer: string;
  category: number;
}

export const QUIZ_DATA: QuizQuestion[] = [
  // Category 1: Introduction
  { id: 'i1', category: 1, text: "What are the three parts of an introduction paragraph (in order)?", correctAnswer: "Hook, bridge, thesis statement", options: ["Hook, thesis statement, bridge", "Hook, bridge, thesis statement", "Bridge, thesis statement, hook", "Thesis statement, hook, bridge"] },
  { id: 'i2', category: 1, text: "What is the main goal of a \"bridge\" in your introduction?", correctAnswer: "To connect the hook to the thesis and give background info", options: ["To prove your argument with evidence", "To grab the reader's attention with a story", "To connect the hook to the thesis and give background info", "To summarize the conclusion of the essay"] },
  { id: 'i3', category: 1, text: "Where is the thesis statement usually located?", correctAnswer: "At the very end of the introduction", options: ["At the very beginning of the introduction", "Right after the hook", "At the very end of the introduction", "In the middle of the bridge"] },
  { id: 'i4', category: 1, text: "A strong thesis statement should include which two things?", correctAnswer: "A claim and your main reasons", options: ["A hook and a bridge", "A claim and your main reasons", "A quote and a citation", "A summary and a zinger"] },
  { id: 'i5', category: 1, text: "Which of these is a \"Claim\"?", correctAnswer: "A debatable opinion that you are trying to prove", options: ["A fact that everyone agrees on", "A debatable opinion that you are trying to prove", "A piece of evidence from a text", "An interesting question to start the essay"] },
  { id: 'i6', category: 1, text: "What should the \"bridge\" do regarding the counterargument?", correctAnswer: "Briefly introduce the side you are going to argue against", options: ["Prove the counterargument is correct", "Briefly introduce the side you are going to argue against", "Provide three quotes for the other side", "Explain why the other side is 100% wrong immediately"] },
  { id: 'i7', category: 1, text: "What is the purpose of a hook?", correctAnswer: "To make the reader want to keep reading", options: ["To state your line numbers", "To make the reader want to keep reading", "To list all your body paragraph reasons", "To provide a dictionary definition of the topic"] },
  { id: 'i8', category: 1, text: "Which of the following is NOT a good hook strategy?", correctAnswer: "Stating \"In this essay I will write about...\"", options: ["Asking an interesting question", "Telling a mini-story (anecdote)", "Stating \"In this essay I will write about...\"", "Using a shocking fact or statistic"] },

  // Category 2: Standard Body
  { id: 'b1', category: 2, text: "In the T.I.D.E. acronym, what does the \"I\" stand for?", correctAnswer: "Important Evidence", options: ["Interesting Hook", "Important Evidence", "Identify the Bridge", "Introduction"] },
  { id: 'b2', category: 2, text: "Which citation looks correct?", correctAnswer: "For example, “Quote” (Text 3, line 30).", options: ["For example, “Quote.” (Text 3, line 30.)", "For example, “Quote.” (Text 3, line 30).", "For example, “Quote” (Text 3, line 30).", "For example, “Quote.” (Text 3, line 30)"] },
  { id: 'b3', category: 2, text: "What is the purpose of a topic sentence?", correctAnswer: "To introduce the specific reason that paragraph will cover", options: ["To provide a quote from the text", "To introduce the specific reason that paragraph will cover", "To summarize the entire essay", "To give the line numbers for the evidence"] },
  { id: 'b4', category: 2, text: "What are the 3 suggested ways to analyze a quote supporting your side? (select more than one)", correctAnswer: "Clarify, Comment, Connect", options: ["Clarify, Collect, Connect", "Clarify, Comment, Connect", "Collect, Comment, Connect", "Clarify, Comment, Citations"] },
  { id: 'b5', category: 2, text: "Which of these looks best?", correctAnswer: "The author of Text 1 says, “Quote” (line 3).", options: ["The author of (Text 1, line 3) says, “Quote.”", "The author of (Text 1) says, “Quote” (line 3).", "The author of Text 1 says, “Quote” (line 3).", "The author of Text 1, line 3 says “Quote.”"] },
  { id: 'b6', category: 2, text: "What is the main point of analysis (the \"D\" in T.I.D.E)?", correctAnswer: "Your explanation of how the evidence supports your reason", options: ["Copying words from a text that support your reason", "Your explanation of how the evidence supports your reason", "Restating the evidence in a new way", "Listing the next pieces of evidence you will use"] },
  { id: 'b7', category: 2, text: "What does the \"E\" in T.I.D.E. (the last step of a body paragraph) stand for?", correctAnswer: "Ending", options: ["Evidence", "Ending", "Examples", "Explaining"] },
  { id: 'b8', category: 2, text: "What should a concluding sentence do in a body paragraph?", correctAnswer: "Restate/reinforce the paragraph's main point", options: ["Introduce a brand new reason", "Restate/reinforce the paragraph's main point", "End with a thought-provoking question for the reader", "Provide the next quote from the texts"] },
  { id: 'b9', category: 2, text: "If you are moving from a quote to your explanation of it, which transition works best?", correctAnswer: "\"Evidently,\"", options: ["\"Evidently,\"", "\"First,\"", "\"On the other hand,\"", "\"Meanwhile,\""] },

  // Category 3: Counterargument
  { id: 'c1', category: 3, text: "What does a rebuttal do?", correctAnswer: "Explains why the counterargument is wrong or weak", options: ["Explains why the counterargument makes sense", "Analyzes what is good about the counterargument", "Explains why the counterargument is wrong or weak", "Analyzes the counterargument’s context"] },
  { id: 'c2', category: 3, text: "Whose view/opinion are you presenting in a \"Counterargument\"?", correctAnswer: "The side you are NOT on", options: ["Your own view", "The side you are NOT on", "The reader's view", "A neutral view that doesn't take a side"] },
  { id: 'c3', category: 3, text: "What is the best way to start a counterargument paragraph?", correctAnswer: "By stating the opposite view clearly", options: ["By saying that the rest of your essay was wrong", "By stating the opposite view clearly", "By stating that you are also convinced by the other side", "By restating your thesis"] },
  { id: 'c4', category: 3, text: "Which of these is a good transition to introduce a counterargument?", correctAnswer: "\"Opponents might argue that...\"", options: ["\"Furthermore,\"", "\"In conclusion,\"", "\"Opponents might argue that...\"", "\"Specifically,\""] },
  { id: 'c5', category: 3, text: "If a counterargument is partly right but your side is still better, what rebuttal strategy should you use?", correctAnswer: "Explain why it’s weak or outweighed", options: ["Explain why it’s wrong", "Explain why it’s weak or outweighed", "Ignore it and move on to the next evidence", "Explain why it has changed your mind"] },
  { id: 'c6', category: 3, text: "What is the main purpose of including a counterargument in your essay?", correctAnswer: "To show you understand the whole debate and make your side look stronger", options: ["To give your reader a reason to disagree with you", "To make the essay longer", "To show you understand the whole debate and make your side look stronger", "Because you ran out of reasons for your own side"] },
  { id: 'c7', category: 3, text: "Can it work to mix a counterargument into a body paragraph focused on a reason for your side?", correctAnswer: "Yes, if the counterargument connects to the reason", options: ["Yes, if the counterargument connects to the reason", "Yes, if the counterargument is especially weak", "No, it will be too confusing for the reader", "No, counterarguments have to go in their own paragraph"] },
  { id: 'c8', category: 3, text: "When rebutting evidence, what does it mean to say a point is \"Weak\"?", correctAnswer: "It’s true but not important compared to your side", options: ["The evidence is incorrect according to the facts", "It’s true but not important compared to your side", "The author of the text is not a good writer", "The quote is too short to count for anything"] },
  { id: 'c9', category: 3, text: "How should the concluding sentence of a counterargument paragraph end?", correctAnswer: "By bringing the focus back to your own claim", options: ["By leaving the reader thinking the other side is right", "By bringing the focus back to your own claim", "By asking the reader to decide for themselves", "By quoting the other side one last time"] },

  // Category 4: Conclusion
  { id: 'con1', category: 4, text: "What is the first goal of a conclusion paragraph?", correctAnswer: "To restate your claim in a new way", options: ["To introduce new evidence", "To restate your claim in a new way", "To tell a new story related to your claim", "To ask the reader for help"] },
  { id: 'con2', category: 4, text: "Should you include brand new evidence in your conclusion?", correctAnswer: "No, just wrap up what you already discussed", options: ["Yes, to keep the reader interested", "No, just wrap up what you already discussed", "Only if you forgot it in the body paragraphs", "No, you shouldn’t include too much evidence in an essay"] },
  { id: 'con3', category: 4, text: "What is a \"Zinger\" or \"Ending with a Bang\"?", correctAnswer: "A strong final thought that leaves the reader thinking", options: ["A restatement of your overall claim", "A strong final thought that leaves the reader thinking", "A question to the reader about their opinion on the topic", "A reminder that both sides make some good points"] },
  { id: 'con4', category: 4, text: "What should you do when restating a thesis? ", correctAnswer: "Use different words and/or a different sentence order", options: ["Use the same words in the same order as the original", "Choose a different claim", "Use different words and/or a different sentence order", "Replace every word in the thesis; no repeats allowed"] },
  { id: 'con5', category: 4, text: "What is the \"summarize main points\" step in a conclusion?", correctAnswer: "Reminding the reader of the main reasons you proved", options: ["Explaining every quote again, one at a time", "Reminding the reader of the main reasons you proved", "Listing the titles of every text you read", "Summing up the good and bad aspects of your argument "] },
  { id: 'con6', category: 4, text: "Which transition options are best for starting a conclusion?", correctAnswer: "\"Ultimately,\" or \"In summary,\"", options: ["\"For example,\" or “In one instance,”", "\"Ultimately,\" or \"In summary,\"", "\"Additionally,\" or “Moreover,”", "\"Opponents claim...\" or “Naysayers insist…”"] },
  { id: 'con7', category: 4, text: "What is a \"Call to Action\"?", correctAnswer: "A request to the reader reader to do something differently", options: ["A request to the reader reader to do something differently", "The first sentence of the introduction paragraph", "A request for the teacher to give a good grade", "A summary of the counterargument"] },
  { id: 'con8', category: 4, text: "In the X, Y, Z conclusion method, what does the \"Y\" stand for?", correctAnswer: "WHY my claim is true", options: ["WHY my claim is true", "Yesterday's thoughts", "Yes, I said what I said", "Your name and text number"] },
  { id: 'con9', category: 4, text: "The conclusion should make the reader feel:", correctAnswer: "Like the argument is finished and your claim is supported", options: ["Confused about which side is right", "Like the argument is finished and your claim is supported", "Like they need to go read the intro again", "Bored by the repetition"] },

  // Category 5: Transitions
  { id: 't1', category: 5, text: "If you want to add MORE information that supports your current point, which transition is best?", correctAnswer: "\"Furthermore,\"", options: ["\"However,\"", "\"Furthermore,\"", "\"In contrast,\"", "\"Conversely,\""] },
  { id: 't2', category: 5, text: "Which transition should you use to show that the next sentence is a RESULT of the one before it?", correctAnswer: "\"Consequently,\"", options: ["\"Specifically,\"", "\"For instance,\"", "\"Consequently,\"", "\"Additionally,\""] },
  { id: 't3', category: 5, text: "Which word is used to show a CONTRAST between two ideas?", correctAnswer: "\"Nevertheless\"", options: ["\"Moreover\"", "\"Nevertheless\"", "\"Similarly\"", "\"Therefore\""] },
  { id: 't4', category: 5, text: "When giving a specific example of a general point, which transition is most appropriate?", correctAnswer: "\"To illustrate,\"", options: ["\"To illustrate,\"", "\"In sum,\"", "\"Hence,\"", "\"Afterwards,\""] }
];

export function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getQuestionsForPara(type: ParagraphType, isCounter: boolean = false): QuizQuestion[] {
  let primaryCategory = 2;
  if (type === 'introduction') primaryCategory = 1;
  else if (isCounter) primaryCategory = 3;
  else if (type === 'conclusion') primaryCategory = 4;

  const primaryQuestions = shuffle(QUIZ_DATA.filter(q => q.category === primaryCategory));
  const transitionQuestions = shuffle(QUIZ_DATA.filter(q => q.category === 5));

  // We want to return a pool. The component will pick 1 or 2.
  return [...primaryQuestions, ...transitionQuestions];
}
