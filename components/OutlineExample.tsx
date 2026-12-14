import React from 'react';

// A finished example outline, based on the class text set "Should self-driving cars replace human drivers?"
// (Regents ELA, Aug. '17, Texts 1-4). It is shown before the student starts and again whenever they ask for it.
// The point of it is how LITTLE is written in each box.

interface ExampleParagraph {
    section: string;
    isCounter?: boolean;
    topicLabel: string;
    topic: string;
    evidence: string[];
    notesLabel: string;
    notes: string;
}

export const OUTLINE_EXAMPLE_TOPIC = 'Should self-driving cars replace human drivers?';
export const OUTLINE_EXAMPLE_THESIS = 'Self-driving cars should replace human drivers because they are safer and more convenient.';

const EXAMPLE_PARAGRAPHS: ExampleParagraph[] = [
    {
        section: 'Body Paragraph 1',
        topicLabel: 'Topic: Reason 1',
        topic: 'safer',
        evidence: [
            'Text 4, line 5 – human error = 90%+ of crashes',
            'Text 2, lines 27–28 – 16 crashes, human at fault every time',
        ],
        notesLabel: 'Analysis notes (optional)',
        notes: 'computers make fewer mistakes',
    },
    {
        section: 'Body Paragraph 2',
        topicLabel: 'Topic: Reason 2',
        topic: 'more convenient',
        evidence: [
            'Text 1, line 2 – read or nap during the ride',
            'Text 1, lines 17–18 – car parks itself',
        ],
        notesLabel: 'Analysis notes (optional)',
        notes: '',
    },
    {
        section: 'Body Paragraph 3',
        isCounter: true,
        topicLabel: 'Topic: Counterclaim',
        topic: 'drivers will lose jobs',
        evidence: [
            'Text 3, lines 4–5 – pro drivers “a thing of the past”',
            'Text 3, lines 20–21 – trucking = top job in 29 states',
        ],
        notesLabel: 'Rebuttal notes',
        notes: 'change takes decades = time to find new jobs; saving lives matters more',
    },
];

const Box: React.FC<{ children: React.ReactNode; empty?: boolean }> = ({ children, empty }) => (
    <div className={`border-2 rounded-lg px-3 py-2 text-lg leading-snug ${empty ? 'border-dashed border-slate-200 text-slate-400 italic' : 'border-slate-200 bg-white text-slate-800 font-medium'}`}>
        {children}
    </div>
);

const SmallLabel: React.FC<{ children: React.ReactNode; orange?: boolean }> = ({ children, orange }) => (
    <div className={`text-xs font-black uppercase tracking-widest mb-1 ${orange ? 'text-orange-600' : 'text-slate-500'}`}>{children}</div>
);

const OutlineExample: React.FC = () => (
    <div className="text-left">
        <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4 mb-6">
            <p className="text-lg font-bold text-amber-900 mb-2">An outline is a plan, not the essay. Keep it short!</p>
            <ul className="list-disc pl-6 space-y-1 text-lg text-amber-900">
                <li>Only the <strong>thesis</strong> is a full sentence.</li>
                <li>Every other box gets <strong>a few words</strong>.</li>
                <li>For evidence, write <strong>where to find it</strong> and a few words to remind you what it says. Do not copy the quote.</li>
                <li>You will write the full sentences later, in your draft.</li>
            </ul>
        </div>

        <div className="space-y-4 mb-6">
            <div>
                <SmallLabel>Topic</SmallLabel>
                <Box>{OUTLINE_EXAMPLE_TOPIC}</Box>
            </div>
            <div>
                <SmallLabel>Thesis statement (a full sentence)</SmallLabel>
                <Box>{OUTLINE_EXAMPLE_THESIS}</Box>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {EXAMPLE_PARAGRAPHS.map(p => (
                <div key={p.section} className={`rounded-xl border-2 p-4 space-y-3 ${p.isCounter ? 'border-orange-200 bg-orange-50/40' : 'border-indigo-100 bg-slate-50'}`}>
                    <h4 className={`font-black uppercase tracking-tight text-lg ${p.isCounter ? 'text-orange-600' : 'text-indigo-700'}`}>{p.section}</h4>
                    <div>
                        <SmallLabel orange={p.isCounter}>{p.topicLabel}</SmallLabel>
                        <Box>{p.topic}</Box>
                    </div>
                    <div>
                        <SmallLabel orange={p.isCounter}>{p.isCounter ? 'Evidence from the other side' : 'Evidence'}</SmallLabel>
                        <div className="space-y-2">
                            {p.evidence.map(e => <Box key={e}>{e}</Box>)}
                        </div>
                    </div>
                    <div>
                        <SmallLabel>{p.notesLabel}</SmallLabel>
                        {p.notes ? <Box>{p.notes}</Box> : <Box empty>left blank – that’s okay</Box>}
                    </div>
                </div>
            ))}
        </div>
    </div>
);

export default OutlineExample;
