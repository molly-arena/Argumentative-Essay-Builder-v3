import { Step, ExamplePair } from '../types';

// When a student answers "No" to a revision question, this picks a short tip and
// the sentence starters already in the app that best match that question.

export interface RevisionStem {
    stem: string;
    example?: string | ExamplePair;
}

export interface RevisionFix {
    tip: string;
    stemsLabel?: string;
    stems: RevisionStem[];
}

export const BLOCK_QUOTE_TIP =
    'A quote longer than four lines (about 40 words) is too long to sit inside a sentence. Either cut it down and mark the missing words with an ellipsis (...), or format it as a block quote: introduce it with a colon, start the quote on a new line, indent the whole quote, leave off the quotation marks, and put the citation after the final period.';

export const BLOCK_QUOTE_DONE_TIP =
    'Your quote is now a block quote. Check two things. First, the words that introduce the quote should end with a colon. Second, the citation should come after the period at the end of the quote.';

const has = (q: string, ...words: string[]) => words.some(w => q.includes(w));

const stepStems = (step: Step, purposeFilter?: (purpose: string) => boolean): RevisionStem[] =>
    (step.suggestions || [])
        .filter(g => !purposeFilter || purposeFilter(g.purpose.toLowerCase()))
        .flatMap(g => g.stems || []);

const strategyStems = (step: Step, purposeWord: string, subWords: string[] = []): RevisionStem[] => {
    const strategy = (step.analysisStrategies || []).find(s => s.purpose.toLowerCase().startsWith(purposeWord));
    if (!strategy) return [];
    const preferred = strategy.subStrategies.filter(sub => subWords.some(w => sub.name.toLowerCase().includes(w)));
    const subs = preferred.length > 0 ? preferred : strategy.subStrategies;
    return subs.flatMap(sub => sub.stems || []);
};

export const getRevisionFix = (question: string, step: Step, allSteps: Step[] = []): RevisionFix => {
    const q = question.toLowerCase();
    const isAnalysis = step.stepType === 'analysis' || !!step.analysisStrategies;
    const isRebuttal = step.stepType === 'rebuttal';
    const isConclusion = step.stepType === 'conclusion';
    const allStems = stepStems(step);
    const transitionStems = stepStems(step, p => p.includes('transition'));

    // --- Citations
    if (has(q, 'citation', 'cite')) {
        return {
            tip: 'Put the citation in parentheses right after the closing quotation mark. The period goes after the parentheses, not inside the quote. Example: "..." (Source 1, line 11).',
            stems: [],
        };
    }

    // --- Quote length
    if (has(q, 'short enough', 'as short as', 'long quote', 'ellipsis')) {
        return { tip: 'Keep only the words that prove your point. Replace the words you cut with an ellipsis (...). ' + BLOCK_QUOTE_TIP, stems: [] };
    }

    // --- Unclear words inside a quote
    if (has(q, 'brackets')) {
        return {
            tip: 'If a word in the quote is unclear without the rest of the source (like "he," "it," or "they"), add the missing information in square brackets right after it. Example: "He [the mayor] said..."',
            stems: [],
        };
    }

    // --- Quote accuracy
    if (has(q, 'exactly as it is', 'quote accurate')) {
        return {
            tip: 'Open the source and compare your quote to it word by word. Fix any words or punctuation that changed. If you leave words out on purpose, mark the spot with an ellipsis (...).',
            stems: [],
        };
    }

    // --- Order / placement of evidence
    if (has(q, 'right spot within', 'best quote to put first', 'best order', 'second piece', 'should move', 'fit in this paragraph', 'rest of this paragraph')) {
        return {
            tip: 'Try it out: cut the quote together with its explanation, and paste both in the new spot. Then reread the paragraph and fix the transitions so the new order still flows.',
            stemsLabel: 'Starters for introducing evidence',
            stems: allStems,
        };
    }

    // --- Sentence has too much in it
    if (has(q, 'split', 'free of', 'short and general')) {
        const evidenceStep = allSteps.find(s => s.id === 'evidence1' || s.id === 'evidence_counter_1');
        return {
            tip: 'End this sentence with a period right after the main idea. Then move the details or the quote into a new sentence that comes next.',
            stemsLabel: 'Starters for the new sentence with your details',
            stems: evidenceStep ? stepStems(evidenceStep) : [],
        };
    }

    // --- Analysis questions: match the CLARIFY / CONNECT / COMMENT strategies
    if (isAnalysis) {
        if (has(q, 'clear and easy', 'unclear', 'spell out', 'example', 'comparing', 'understand')) {
            const subWords = has(q, 'example', 'comparing') ? ['example', 'analogy'] : ['context', 'meaning', 'process'];
            return {
                tip: 'Add a sentence that makes the evidence easier to understand. You can define a word, explain how something works, or give an example.',
                stemsLabel: 'CLARIFY starters',
                stems: strategyStems(step, 'clarify', subWords),
            };
        }
        if (has(q, 'connect', 'reason', 'claim', 'topic sentence', 'main point', 'supports')) {
            const subWords = has(q, 'claim') && !has(q, 'reason') ? ['claim'] : has(q, 'reason', 'topic sentence', 'main point', 'supports') ? ['reason'] : ['reason', 'claim'];
            return {
                tip: 'Add a sentence that says exactly how this evidence proves your point. Do not make the reader guess the connection.',
                stemsLabel: 'CONNECT starters',
                stems: strategyStems(step, 'connect', subWords),
            };
        }
        if (has(q, 'feel', 'energy')) {
            return {
                tip: 'Let your opinion show. Pick words that match how strongly you feel about what the quote says.',
                stemsLabel: 'COMMENT starters',
                stems: strategyStems(step, 'comment', ['emotional']),
            };
        }
        if (has(q, 'happen', 'because of this')) {
            return {
                tip: 'Add a sentence about what has happened, or what could happen, because of this evidence.',
                stemsLabel: 'COMMENT starters',
                stems: strategyStems(step, 'comment', ['consequence']),
            };
        }
        if (has(q, 'conclusion')) {
            return {
                tip: 'Finish your thinking. Tell the reader what this evidence proves.',
                stemsLabel: 'COMMENT starters',
                stems: strategyStems(step, 'comment', ['conclusion']),
            };
        }
        if (has(q, 'repeating yourself')) {
            return {
                tip: 'Say something new about this evidence. Try a different kind of analysis than you used for your other quote.',
                stemsLabel: 'Analysis starters',
                stems: [...strategyStems(step, 'clarify'), ...strategyStems(step, 'comment')],
            };
        }
        // "So what?", significance, importance, depth
        return {
            tip: 'Do not stop at what the quote says. Add a sentence that explains why it matters.',
            stemsLabel: 'COMMENT starters',
            stems: strategyStems(step, 'comment', ['significance', 'conclusion']),
        };
    }

    // --- Rebuttals
    if (isRebuttal) {
        return {
            tip: has(q, 'disagree')
                ? 'Start your rebuttal with words that leave no doubt about which side you are on.'
                : 'Talk back to this exact quote. Say what is wrong or weak about it, and bring in a fact or a new idea instead of only repeating your claim.',
            stemsLabel: 'Rebuttal starters',
            stems: allStems,
        };
    }

    // --- Transitions and flow
    if (has(q, 'integrated', 'smoothly') && step.id.includes('evidence')) {
        return {
            tip: 'Your own words and the quote should read like one sentence. Read it out loud. If it sounds choppy, lead into the quote with a different starter.',
            stemsLabel: 'Starters for introducing evidence',
            stems: allStems,
        };
    }
    if (has(q, 'transition', 'flow')) {
        return {
            tip: 'Begin the sentence with a transition word or phrase that shows how it connects to the sentence before it. Most transitions at the start of a sentence need a comma after them.',
            stemsLabel: transitionStems.length > 0 ? 'Transitions' : 'Starters that include a transition',
            stems: transitionStems.length > 0 ? transitionStems : allStems,
        };
    }

    // --- Making the other side clear
    if (has(q, 'other side', 'not your side', 'disagree', 'fairly', 'specific group', 'specific person', 'specific argument', 'believable')) {
        return {
            tip: has(q, 'fairly')
                ? 'State the other side the way they would say it themselves. Then use an introduction that shows it is their view, not yours.'
                : 'Introduce this with words that show someone else believes it, not you. If you know who makes this argument, name them.',
            stemsLabel: 'Starters that show it is the other side',
            stems: allStems,
        };
    }

    // --- Repeated wording
    if (has(q, 'same words', 'same wording', 'new wording', 'fresh wording', 'new way', 'different wording', 'different enough', 'different from the ones')) {
        const restate = stepStems(step, p => !p.includes('transition'));
        return {
            tip: 'Keep the idea, but change the words. Swap key words for synonyms, or flip the order of the sentence.',
            stemsLabel: 'Ways to say it differently',
            stems: isConclusion && restate.length > 0 ? restate : allStems,
        };
    }

    // --- Everything else: a tip for this part of the paragraph, plus its starters
    const tipForPart = (): string => {
        if (step.id === 'hook') return 'A strong hook is short and makes the reader curious about your topic. Try a different kind of hook: a question, a bold statement, a surprising fact, or a very short story.';
        if (step.id === 'bridge_background') return 'Give the reader what they need before they can follow your argument: what the topic is, what key terms mean, and what has happened so far. Cut anything that does not help your claim.';
        if (step.id === 'bridge_debate') return 'Name the debate itself in one general sentence. Use a word like "debate," "dispute," or "controversial," and do not take a side yet.';
        if (step.id === 'bridge_counter') return 'State what the other side believes in one sentence. Keep it short, because the details belong in your body paragraphs.';
        if (step.id === 'thesis') return 'A thesis statement answers the essay question with your claim and your reasons. List the reasons in the same order as your body paragraphs.';
        if (step.id === 'topic_sentence') return 'Look at your thesis statement and find the reason this paragraph is about. State that one reason clearly in a single, general sentence.';
        if (step.id.includes('evidence')) return 'Reread your topic sentence, then the quote. If the quote does not clearly prove the reason, choose a stronger quote from your sources, or introduce it in a way that shows the link.';
        if (step.id === 'restate_claim') return 'Restate your claim with confidence, in new words. Start with a conclusion transition.';
        if (step.id.startsWith('restate_points')) return 'Sum up each body paragraph in one short sentence. Leave out the quotes and details.';
        if (step.id === 'end_with_bang') return 'End with one strong final thought: a call to action, a big idea, a look to the future, or an echo of your hook.';
        if (isConclusion) return 'Wrap up this paragraph in one sentence. Use an ending transition, restate your point in new words, and do not add new details.';
        return 'Reread the highlighted part of your draft. Rewrite it so that your answer to this question becomes yes.';
    };
    return {
        tip: tipForPart(),
        stemsLabel: allStems.length > 0 ? 'Sentence starters for this part' : undefined,
        stems: allStems,
    };
};
