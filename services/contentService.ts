import { ParagraphContent, ParagraphType, Step, AnalysisStrategy, ExamplePair } from '../types';

const UNIVERSAL_THESIS = "Taking all evidence into consideration, money can buy happiness because it provides the security needed for a better life and allows people to pay for meaningful experiences.";
const SAMPLE_COUNTER = "Some argue that money doesn't make a family happy because you have to give your children time, not just things.";
export const SAMPLE_QUOTE = '"the paper showed a rise in life satisfaction over countries worldwide as GDP rose" (Source 1, line 23)';
const SAMPLE_QUOTE_2 = '"spending money on experiences will give you many moments of happiness" (Source 3, line 15)';
const SAMPLE_QUOTE_3 = '"Having enough money means no anxiety when shopping at the grocery store, going out to eat or paying your rent." (Source 3, lines 9-10)';

const pairWithContext = (context: string, usage: string): ExamplePair => ({
  reference: context,
  referenceLabel: "Previous Sentence",
  usage
});

const pairWithThesis = (usage: string): ExamplePair => ({
  reference: UNIVERSAL_THESIS,
  referenceLabel: "Thesis Statement Reference",
  usage
});

const pairWithCounter = (usage: string): ExamplePair => ({
  reference: SAMPLE_COUNTER,
  referenceLabel: "Counterargument Being Rebutted",
  usage
});

const pairWithQuote = (usage: string): ExamplePair => ({
  reference: SAMPLE_QUOTE,
  referenceLabel: "Evidence Being Analyzed",
  usage
});

const pairWithQuote2 = (usage: string): ExamplePair => ({
  reference: SAMPLE_QUOTE_2,
  referenceLabel: "Evidence Being Analyzed",
  usage
});

const pairWithQuote3 = (usage: string): ExamplePair => ({
  reference: SAMPLE_QUOTE_3,
  referenceLabel: "Evidence Being Analyzed",
  usage
});

const analysisStrategies: AnalysisStrategy[] = [
  {
    purpose: "CLARIFY (define or explain something about the evidence)",
    description: "Make clear what something means in the quote.",
    subStrategies: [
      {
        name: "explain a process",
        description: "",
        stems: [
          { stem: "placeholder_topic involves the following steps: ____.", example: pairWithQuote("Measuring a country's GDP involves the following steps: totaling the value of all goods and services produced.") },
          { stem: "Important parts of the placeholder_topic process include ____.", example: pairWithQuote("Important parts of the financial security process include planning the trip and enjoying the positive memories later.") },
          { stem: "To understand how placeholder_topic works, one must first recognize that ____.", example: pairWithQuote("To understand how the $75,000 limit works, one must first recognize that the limit might be different in different cities, but the general idea is that there is an average number that satisfies basic happiness needs.") }
        ]
      },
      {
        name: "provide context for something in the quote",
        description: "",
        stems: [
          { stem: "To understand the importance of this, it is necessary to note that _____.", example: pairWithQuote("To understand the importance of this, it is necessary to note that a higher GDP usually means a country has better schools and hospitals.") },
          { stem: "The history of ____ is relevant here because ____.", example: pairWithQuote("The history of global wealth is relevant here because it shows that as countries get richer, their citizens generally rate their lives higher.") },
          { stem: "placeholder_idea~from~quote has been tried before, and it ((pick one: worked / did not work)) because ___.", example: pairWithQuote2("Spending money on experiences has been tried before, and it worked because the vacations gave families memories that lasted for years.") },
          { stem: "This idea cannot be fully appreciated unless we also realize that ____.", example: pairWithQuote("This idea cannot be fully appreciated unless we also realize that poverty causes extreme stress.") }
        ]
      },
      {
        name: "provide an example of something in the quote",
        description: "",
        stems: [
          { stem: "For example, ____.", example: pairWithQuote("For example, being able to go to the dentist without worrying about the bill is a sign of a better life.") },
          { stem: "One compelling instance of placeholder_detail is ____.", example: pairWithQuote("One compelling instance of a better life is being able to afford a safe home in a good neighborhood.") },
          { stem: "A case in point is _____, which reveals that ____.", example: pairWithQuote("A case in point is the rise in life satisfaction in Source 1, which reveals that money really does help people feel better.") }
        ]
      },
      {
        name: "provide an analogy",
        description: "",
        stems: [
          { stem: "placeholder_detail would be like placeholder_creative~comparison, because ___.", example: pairWithQuote("A high salary without any free time would be like owning a car with no gasoline, because you have something valuable but can't use it to go anywhere.") },
          { stem: "placeholder_detail is just as important as placeholder_creative~comparison, since ___.", example: pairWithQuote("Providing for a family's basic needs is just as important as building a strong foundation for a house.") },
          { stem: "____ is just as bad as if placeholder_creative~comparison.", example: pairWithQuote("Being unable to afford healthcare is just as bad as if no hospitals or doctors existed at all.") },
          { stem: "Think of it like this: ____.", example: pairWithQuote2("Think of it like this: money is vanilla extract—a key ingredient, but not tasty unless you mix it with other ingredients; like a cake with vanilla, a family experience can't happen without money, but it is much better than money by itself..") },
          { stem: "In other words, this demonstrates that ___.", example: pairWithQuote2("In other words, this demonstrates that the real value of money is measured not in what you own, but in what you experience.") }
        ]
      },
      {
        name: "explain the meaning of a content-specific term",
        description: "",
        stems: [
          { stem: "In this context, the term placeholder_word signifies ___.", example: pairWithQuote("In this context, the term 'satiate' signifies that happiness reaches a maximum point and stops growing.") },
          { stem: "Here, the word placeholder_word can be defined as ___.", example: pairWithQuote("Here, the word 'dimension' can be defined as a specific part or aspect of someone's well-being.") },
          { stem: "The acronym ___ stands for ___, meaning ___.", example: pairWithQuote("The acronym GDP stands for Gross Domestic Product, meaning the total value of everything a country produces.") },
          { stem: "placeholder_word does not just mean ___; it also means ___.", example: pairWithQuote("'Security' does not just mean safety from crime; it also means being able to afford your bills.") },
          { stem: "Notice the word choice here: placeholder_word. This means ___.", example: pairWithQuote2("Notice the word choice here: 'moments' of happiness. This means money is most valuable when used to create experiences, not to accumulate things.") }
        ]
      }
    ]
  },
  {
    purpose: "CONNECT (tie the evidence to something else, like other evidence, your reason, or your claim)",
    description: "Connect the quote to another quote, to your reason, and/or to your claim.",
    subStrategies: [
      {
        name: "show how pieces of evidence are similar",
        description: "",
        stems: [
          { stem: "Compare this to the previously noted placeholder_other~detail; they both ___.", example: pairWithQuote("Compare this to the previously noted rise in life rating; they both show that money and happiness are linked.") },
          { stem: "To grasp how important this is, remember that placeholder_other~detail. Together, these convey ___.", example: pairWithQuote("To grasp how important this is, remember that happiness stops increasing around $75k. Together, these convey that there is a limit to how much money helps.") },
          { stem: "Much like placeholder_someone said, here it is evident that ___.", example: pairWithQuote("Much like the author of Source 1 said, here it is evident that wealth leads to higher life satisfaction.") },
          { stem: "These two pieces of the puzzle indicate ___ because ____.", example: pairWithQuote("These two pieces of the puzzle indicate that money helps because it solves the physical problems of poverty.") },
          { stem: "Similar to placeholder_other~idea, this suggests that placeholder_similar_idea.", example: pairWithQuote2("Similar to the finding in Source 1 that life satisfaction rises with income, this suggests that spending money wisely really can lead to greater happiness.") },
          { stem: "Seeing this evidence side by side, one must conclude ____.", example: pairWithQuote("Seeing this evidence side by side, one must conclude that while money helps, relationships matter just as much.") }
        ]
      },
      {
        name: "show how pieces of evidence are different",
        description: "",
        stems: [
           { stem: "In contrast to the earlier suggestion that ___, this makes the point that ___.", example: pairWithQuote("In contrast to the earlier suggestion that money only buys objects, this makes the point that it can also buy lasting memories.") },
           { stem: "Unlike the suggestions of placeholder_someone, the fact that ___ indicates ___.", example: pairWithQuote("Unlike the suggestions of Source 2, the fact that money reduces stress indicates that being rich has significant quality-of-life benefits.") },
           { stem: "Although it may have seemed like ____, now it is apparent that ____.", example: pairWithQuote("Although it may have seemed like money always creates greed, now it is apparent that it can actually cause security for parents.") }
        ]
      },
      {
        name: "show how the evidence relates to the reason your paragraph is discussing",
        description: "",
        stems: [
          { stem: "Evidently, placeholder_reason is true due to placeholder_restate~key~point~from_quote.", example: pairWithQuote3("Evidently, that income buys security is true due the lowered anxiety that comes from knowing you can pay rent each month without trouble.") },
          { stem: "Is it clear now why placeholder_reason? placeholder_restate~key~point~from~quote.", example: pairWithQuote("Is it clear now why the experiences money buys can lead to happiness? It gives people the chance to make positive memories such as that trip to Disney or that fancy dinner that they would otherwise need to skip.") },
          { stem: "Because of placeholder_restate~key~point~from~quote, we can see that placeholder_reason must be taken seriously.", example: pairWithQuote3("Because of the amount of moments we all have in our lives, and the time they can last as memories (hopefully good ones!), we can see that the argument for experiences must be taken seriously.") }
        ]
      },
      {
        name: "show how the evidence relates to the claim you are proving",
        description: "",
        stems: [
          { stem: "This supports the claim that placeholder_claim because placeholder_restate~key~point~from~quote.", example: pairWithQuote("This supports the claim that money leads to a better life because it shows that financial security directly improves daily wellbeing.") },
          { stem: "In other words, this is direct proof that placeholder_claim.", example: pairWithQuote("In other words, this is direct proof that money is a key ingredient in a happy, healthy life.") },
          { stem: "This evidence confirms placeholder_claim — in fact, ___.", example: pairWithQuote("This evidence confirms that money improves happiness — in fact, it shows the relationship is measurable and significant.") },
          { stem: "Without this kind of evidence, one might question whether placeholder_claim; but now that doubt disappears.", example: pairWithQuote("Without this kind of evidence, one might question whether money truly affects wellbeing; but now that doubt disappears.") },
          { stem: "This is exactly the kind of evidence that proves placeholder_claim.", example: pairWithQuote("This is exactly the kind of evidence that proves that financial stability leads to a higher quality of life.") },
          { stem: "This detail is key to understanding why placeholder_claim must be true.", example: pairWithQuote("This detail is key to understanding why the argument that wealth supports happiness must be true.") }
        ]
      }
    ]
  },
  {
    purpose: "COMMENT (share your opinion or feelings about the evidence)",
    description: "Give your opinion/review of some part of the quote—say a feeling it should create, etc.",
    subStrategies: [
      {
        name: "point out strengths and weaknesses of the source",
        description: "",
        stems: [
          { stem: "Because the writer, placeholder_someone, has deep knowledge about ___, this idea that placeholder_idea~from~quote is especially convincing.", example: pairWithQuote("Because the writer has deep knowledge about GDP, this idea that satisfaction rises with wealth is especially convincing.") },
          { stem: "The organization ___ is full of experts on placeholder_topic, so they likely know what they are talking about when they say placeholder_idea~from~quote.", example: pairWithQuote("The organization that studied the $75,000 limit is full of experts on psychology, so they likely know what they are talking about when they say that income stops improving happiness at a certain point.") },
          { stem: "Although placeholder_someone could be biased because they ___, the information still seems reliable, given that ___.", example: pairWithQuote("Although a researcher could be biased because they want to find results, the information still seems reliable given that the study collected data from people across many different countries.") },
          { stem: "Notice the title held by placeholder_someone. Their years of experience in ____ make them a highly credible source of information about placeholder_idea~from~quote.", example: pairWithQuote("Notice the title held by the author. Their years of experience in social science make them a highly credible source of information about life ratings.") }
        ]
      },
      {
        name: "point out strengths and weaknesses of the type of evidence",
        description: "",
        isEvidenceTypePicker: true,
        stems: [] 
      },
      {
        name: "reveal a consequence of the evidence or supporting reason",
        description: "",
        stems: [
          { stem: "Because of this, placeholder_consequence~or~result.", example: pairWithQuote3("Because of this, families will be able to handle everyday costs without fear or tension.") },
          { stem: "This will inevitably lead to placeholder_consequence~or~result.", example: pairWithQuote2("This will inevitably lead to a society where people prioritize travel and learning over buying things.") },
          { stem: "Right away, the result will be placeholder_consequence~or~result, and as time goes on, the effect will ((pick one: increase / decrease / worsen / escalate / improve)) because ___.", example: pairWithQuote3("Right away, the result will be less stress, and as time goes on, the effect will improve because everyday decisions stop feeling like emergencies.") },
          { stem: "Eventually, placeholder_consequence~or~result will ensue as ___.", example: pairWithQuote3("Eventually, a deeper sense of peace will ensue as families realize they do not need to stress over bills.") },
          { stem: "The end result ((pick one: was / is / will be)) that placeholder_consequence~or~result.", example: pairWithQuote("The end result will be that people will rate their lives as much higher than before.") },
          { stem: "Most predict that this will have a placeholder_positive~OR~negative impact on placeholder_group~of~people because ___.", example: pairWithQuote2("Most predict that this will have a positive impact on everyone, from families to couples to single people, because good experiences make us happy.") },
          { stem: "This will have consequences such as placeholder_consequence~or~result.", example: pairWithQuote("This will have consequences such as people working fewer hours to spend more time on hobbies.") },
          { stem: "placeholder_group~of~people will face positive outcomes, because ___.", example: pairWithQuote("Families with financial stability will face positive outcomes, because they can afford better education.") },
          { stem: "A bonus of the decision ((pick one: was / is / will be)) that placeholder_consequence~or~result.", example: pairWithQuote("A bonus of the decision will be that you will have stories to tell for years.") },
          { stem: "Unintended side effects of placeholder_idea~from~quote ((pick one: included / include / may include)) placeholder_consequence~or~result.", example: pairWithQuote("Unintended side effects of having a high salary may include having less time to see your friends.") },
          { stem: "Not enough people are paying attention to how ((pick one: positive / negative)) this could be due to placeholder_consequence~or~result.", example: pairWithQuote("Not enough people are paying attention to how positive the reduction in poverty could be for a child's confidence.") },
          { stem: "This will benefit placeholder_group~of~people because ___.", example: pairWithQuote("This will benefit everyone because a richer country can afford better hospitals and schools.") }
        ]
      },
      {
        name: "state an emotional reaction to the evidence",
        description: "",
        stems: [
          { stem: "This fact is placeholder_emotion~being~caused because ___.", example: pairWithQuote("This fact is inspiring because it suggests that some people can escape poverty and be happy.") },
          { stem: "That idea is wonderful because ___.", example: pairWithQuote3("That idea is wonderful because it means that everyday life could feel calm and safe for millions of people.") },
          { stem: "placeholder_idea~from~quote is upsetting because ___, placeholder_pick~a~FANBOYS~word ___.", example: pairWithQuote("The increase of happiness that goes along with national wealth is upsetting because where you are born is based on luck, but even in poorer countries, people can still make financial choices that increase their joy.") },
          { stem: "Anyone who hears this should feel placeholder_emotion since ___.", example: pairWithQuote2("Anyone who hears this should feel hopeful since it shows that small investments in experience can add up to a lifetime of happiness.") },
          { stem: "Wait, is that true? The idea of placeholder_idea~from~quote is so shocking because ___.", example: pairWithQuote("Wait, is that true? The idea of satisfaction having no limit is so shocking because it contradicts what many people believe.") }
        ]
      },
      {
        name: "draw a conclusion based on the evidence",
        description: "",
        stems: [
          { stem: "Therefore, it is clear that ___.", example: pairWithQuote("Therefore, it is clear that money is a tool, not the final goal.") },
          { stem: "Because of this, we can conclude that ___.", example: pairWithQuote2("Because of this, we can conclude that we should prioritize experiences over material goods when deciding how to spend our money.") },
          { stem: "Details like placeholder_detail establish the truth of placeholder_claim in that ___.", example: pairWithQuote("Details like the GDP rise establish the truth of the claim in that money solves many physical problems.") },
          { stem: "Could anyone now argue that placeholder_counterargument is true? No, because ___.", example: pairWithQuote("Could anyone now argue that money is useless? No, because it clearly improves the quality of life.") },
          { stem: "The answer is obvious: placeholder_claim because ___.", example: pairWithQuote("The answer is obvious: money buys happiness because it allows us to afford the things that make life easier.") }
        ]
      },
      {
        name: "explain the significance of a piece of evidence",
        description: "",
        stems: [
          { stem: "placeholder_detail matters because ___.", example: pairWithQuote("Having a better life matters because it gives people the freedom to focus on their passions.") },
          { stem: "So what? Well, placeholder_why~it~matters.", example: pairWithQuote("So what? Well, if people are happier, they are more likely to be kind and productive citizens.") },
          { stem: "Though this may seem like a small point, it is very important because ___.", example: pairWithQuote2("Though this may seem like a small point, it is very important because a moment is not just a moment—it begins a memory that can be a source of lasting cheer.") },
          { stem: "On a deeper level, this means that ___.", example: pairWithQuote("On a deeper level, this means that our society needs to rethink its relationship with work and wealth.") },
          { stem: "The impact on placeholder_group~of~people will be especially significant, considering that ___.", example: pairWithQuote3("The impact on children will be especially significant, considering that growing up in a financially stable household gives them fewer stressors and better access to education, healthcare, and opportunity.") },
          { stem: "For placeholder_group~of~people, this means ___.", example: pairWithQuote2("For families, this means that time is the most valuable currency of all.") }
        ]
      }
    ]
  }
];

const rebuttalSuggestions = [
    { purpose: "Wrong", stems: [
        { stem: "That is plainly incorrect; the truth is that ___.", example: pairWithCounter("That is plainly incorrect; the truth is that having money actually gives parents the choice to work less and spend more quality time with their children.") },
        { stem: "The point may appear plausible, but in fact ___.", example: pairWithCounter("The point may appear plausible, but in fact, most wealthy people use their money to buy experiences that bring their families closer together.") },
        { stem: "While this position is popular, it is not supported by facts such as ___.", example: pairWithCounter("While this position is popular, it is not supported by facts such as the rise in life satisfaction seen in Source 1.") },
        { stem: "At first glance, this view seems convincing, but ___.", example: pairWithCounter("At first glance, this view seems convincing, but it ignores the fact that being poor causes much more stress than being 'stereotyped.'") },
        { stem: "Placeholder_idea~from~quote is simply not the case, because ___.", example: pairWithCounter("The idea that happiness stops at $75,000 is simply not the case, because newer research in Source 1 shows that life ratings keep going up.") },
        { stem: "If that idea feels placeholder_flaw, that is because _____.", example: pairWithCounter("If that idea feels weak, that is because it only focuses on a small group of people instead of the whole world.") }
    ]},
    { purpose: "Partly wrong / missing something", stems: [
        { stem: "What placeholder_someone's argument overlooks is that ___.", example: pairWithCounter("What the other side's argument overlooks is that money can be used to buy travel, which creates memories.") },
        { stem: "Although part of this claim is valid, it suffers from a flaw: specifically, placeholder_flaw.", example: pairWithCounter("Although part of this claim is valid, it suffers from a flaw: specifically, it assumes all rich families ignore their children.") },
        { stem: "This belief rests on the incorrect assumption that ___, when really, ___.", example: pairWithCounter("This belief rests on the incorrect assumption that money and time are opposites, when really, money buys you free time.") },
        { stem: "placeholder_someone contradicts themselves here: ___ and ____ can’t both be true.", example: pairWithCounter("The author contradicts themselves here: they say memories are important, but then they argue against the money needed to make them.") }
    ]},
    { purpose: "Weak", stems: [
        { stem: "Despite its accuracy, this cannot compete with the reality that ____.", example: pairWithCounter("Despite its accuracy, the $75,000 limit cannot compete with the reality that a higher GDP leads to better hospitals and schools.") },
        { stem: "More urgently, however, ___.", example: pairWithCounter("More urgently, however, we must realize that not having enough money for basics is a much bigger problem than being judged.") },
        { stem: "Outweighing that, though, is the fact that ___.", example: pairWithCounter("Outweighing that, though, is the fact that money gives you the security to focus on your relationships without fear.") },
        { stem: "That may be true, but it is a minor point compared with ___.", example: pairWithCounter("That may be true, but the fear of being stereotyped is a minor point compared with the security of knowing a family's needs are met.") }
    ]},
    { purpose: "Problems with the evidence", isEvidenceTypePicker: true, stems: [] }
];

const rebuttalRevisionQuestions = [
    "Did you explain why this exact quote is wrong or weak? (Revise if you went off-topic or repeated your claim with no new ideas.)",
    "Did you use enough proof to show how wrong or weak this counterargument is? (Another quote can help.)", "Is it clear you disagree, even if you felt the evidence made some good points?"
];

const conclusionSentenceSuggestions = [
    { purpose: "Transition options", stems: [
      { stem: "With all of this in mind, ...", example: pairWithThesis("With all of this in mind, it is clear that wealth and happiness are linked.") },
      { stem: "In sum, ...", example: pairWithThesis("In sum, money is a vital resource for building a joyful life.") },
      { stem: "Hence,", example: pairWithThesis("Hence, the evidence proves that experiences are worth the investment.") },
      { stem: "Consequently, ...", example: pairWithThesis("Consequently, a stable income leads to a higher quality of life.") },
      { stem: "Accordingly, ...", example: pairWithThesis("Accordingly, we should focus on careers that provide both security and time.") },
      { stem: "Altogether, ...", example: pairWithThesis("Altogether, these points show that while money isn't everything, it is a key part of happiness.") },
      { stem: "In essence, ...", example: pairWithThesis("In essence, money buys the freedom to enjoy your life.") },
      { stem: "Above all, ...", example: pairWithThesis("Above all, the memories we make are the true measure of our satisfaction.") }
    ] },
    { purpose: "Strategies to restate topic sentence", stems: [
        { stem: "[bold][italic]Use Synonyms[/italic][/bold]\nReplace some words with synonyms.\nlink_thesaurus\n\n[bold]Example:[/bold]\nInstead of saying [color:blue]beneficial[/color], you could say [color:green]valuable[/color] or [color:green]helpful[/color].", example: pairWithThesis("Instead of 'Money is beneficial,' try 'A stable income is valuable.'") },
        { stem: "[bold][italic]Switch the Halves[/italic][/bold]\nIf your topic sentence has two parts (like your claim and your reason), swap their order.\n\n[bold]Example:[/bold]\n[color:blue]Original:[/color] Claim C is true because of Reason R.\n[color:green]Revised:[/color] Reason R is why Claim C is definitely true.", example: pairWithThesis("Reason R is the main reason why Claim C is true.") },
        { stem: "[bold][italic]Compound Sentence[/italic][/bold]\nConnect your point to a larger idea using a word like 'since' or 'due to'.\n\n[bold]Example:[/bold]\n[color:blue]Original:[/color] Exercise is good.\n[color:green]Revised:[/color] Exercise is good [color:green]since[/color] it helps your heart.", example: pairWithThesis("Money is good since it helps your future.") },
        { stem: "[bold][italic]Action Check[/italic][/bold]\nInstead of an adjective phrase, use a verb phrase.\n\n[bold]Example:[/bold]\n[color:blue]Original:[/color] The policy is [color:blue]very effective[/color].\n[color:green]Revised:[/color] The policy [color:green]produces results[/color].", example: pairWithThesis("Instead of 'Having money is helpful,' try 'Financial safety produces results.'") }
    ] }
];

const counterConclusionSuggestions = [
    { purpose: "Transition options", stems: [
      { stem: "With all of this in mind, ...", example: pairWithCounter("With all of this in mind, the benefits of wealth clearly outweigh the social concerns.") },
      { stem: "In sum, ...", example: pairWithCounter("In sum, money is a tool for happiness, even if it comes with minor social challenges.") },
      { stem: "Consequently, ...", example: pairWithCounter("Consequently, we must ensure families have enough resources to thrive.") },
      { stem: "Accordingly, ...", example: pairWithCounter("Accordingly, focusing on experiences is the best path to satisfaction.") },
      { stem: "Therefore, ...", example: pairWithCounter("Therefore, wealth remains a key factor in improving our quality of life.") },
      { stem: "Thus,", example: pairWithCounter("Thus, the evidence proves that money can indeed buy happiness.") }
    ] },
    { purpose: "Strategies to reinforce your claim", stems: [
        { stem: "it is clear that [your claim with at least 2 words replaced with others].", example: pairWithThesis("it is clear that financial stability is essential for a joyful existence.") },
        { stem: "despite the objections, [your claim] remains the best path.", example: pairWithThesis("despite the objections, using money for experiences remains the best path.") },
        { stem: "we must [your claim].", example: pairWithThesis("we must value wealth as a tool for security.") },
        { stem: "these arguments cannot outweigh the strengths of those for [your claim].", example: pairWithThesis("these arguments cannot outweigh the strengths of those for spending money on positive memories.") }
    ]}
];

const standardQuoteStems = [
    { stem: 'As Source # puts it, "______________" (line #).', example: pairWithThesis('As Source 1 puts it, "the paper showed a rise in life satisfaction over countries worldwide as GDP rose" (line 23).') },
    { stem: 'For instance, "______" (Source #, line #).', example: pairWithThesis('For instance, "income satiate fully at an annual income of 75000" (Source 1, line 11).') },
    { stem: 'Source # introduces the idea that "______" (line #).', example: pairWithThesis('Source 1 introduces the idea that "how you rate your life keeps going up with the more money you make" (line 30).') },
    { stem: 'placeholder_someone expresses concern that "______" (Source #, line #).', example: pairWithThesis('Source 2 expresses concern that "while money eased many aspects of these people\'s s lives, it made other aspects more difficult" (Source 2, lines 5-6).') },
    { stem: 'placeholder_someone advocates for this: "______" (Source #, line #).', example: pairWithThesis('Researcher Grant Donnelly advocates for this: "buying experiences, buying things that bring you closer to other people, and buying time-saving services" (Source 1, lines 41-43).') },
    { stem: 'placeholder_someone insists, “______” (Source #, line #).', example: pairWithThesis('John Rampton insists, “spending money on experiences will give you many moments of happiness” (Source 3, line 15).') },
    { stem: 'Evidence like “___” supports my stance (Source #, line #).', example: pairWithThesis('Evidence like “the paper showed a rise in life satisfaction over countries worldwide as GDP rose” supports my stance (Source 1, line 23).') },
    { stem: 'placeholder_someone reminds us that "______" (Source #, line #).', example: pairWithThesis('Researcher Grant Donnelly reminds us that "earning your wealth matters a lot" for happiness (Source 1, line 39).') },
    { stem: 'The author of Source # asserts that “__” (line #).', example: pairWithThesis('The author of Source 3 asserts that “Having enough money means no anxiety when shopping at the grocery store” (line 9).') },
    { stem: 'As evidenced by placeholder_evidence~type, “______” (Source #, line #).', example: pairWithThesis('As evidenced by studies, "happiness levels increase with income up to roughly $75,000 in annual salary" (Source 3, lines 2-3).')},
    { stem: 'placeholder_someone complains that "______" (Source #, line #).', example: pairWithThesis('John Rampton complains that financial "security is overlooked when you are used to it" (Source 3, lines 10-11).') },
    { stem: 'placeholder_someone points out, "______" (Source #, line #).', example: pairWithThesis('The author of Source 1 points out, "the paper showed a rise in life satisfaction over countries worldwide as GDP rose" (Source 1, line 23).') },
    { stem: 'For confirmation of this argument, notice that “____” (Source #, line #).', example: pairWithThesis('For confirmation of this argument, notice that "life satisfaction rose as GDP rose" (Source 1, line 23).') },
    { stem: 'placeholder_someone worries that "______" (Source #, line #).', example: pairWithThesis('Source 2 worries that a lack of money leads to "anxiety when shopping at the grocery store, going out to eat or paying your rent" (Source 3, lines 9-10).') },
    { stem: 'placeholder_someone endorses the idea that placeholder_claim because "______" (Source #, line #).', example: pairWithThesis('The developmental psychologist Robert Kenny endorses the idea that money can support happiness because "These people don\'t have to worry about whether they\'ll have enough to make the mortgage payment, and they feel very fortunate" (Source 2, lines 55-56).') },
    { stem: 'It is important to keep in mind that “______” (Source #, line #).', example: pairWithThesis('It is important to keep in mind that “the paper showed a rise in life satisfaction over countries worldwide as GDP rose” (Source 1, line 23).') },
    { stem: 'placeholder_someone cites the fact that "______" (Source #, line #).', example: pairWithThesis('Paulette Perhach cites the fact that "the paper showed a rise in life satisfaction" across many different countries (Source 1, line 23).') },
    { stem: 'placeholder_someone provides the following justification for the position that placeholder_claim: "______" (Source #, line #).', example: pairWithThesis('Paulette Perhach provides the following justification for the position that money can buy happiness: "the paper showed a rise in life satisfaction over countries worldwide as GDP rose" (Source 1, line 23).') },
    { stem: 'It is difficult to argue with facts such as this: “____” (line #).', example: pairWithThesis('It is difficult to argue with facts such as this: wealthy "people don\'t have to worry about whether they\'ll have enough to make the mortgage payment" (Source 2, lines 55-56).') },
    { stem: 'placeholder_someone warns that "______" (Source #, line #).', example: pairWithThesis('Rampton warns that "the experiences you pay for should be ones that you genuinely enjoy, not just things that society values" (Source 3, lines 17-18).') },
    { stem: 'A powerful supportive point is that "______" (Source #, line #).', example: pairWithThesis('A powerful supportive point is that "spending money on experiences will give you many moments of happiness" (Source 3, line 15).') },
    { stem: 'placeholder_someone maintains that "______" (Source #, line #).', example: pairWithThesis('Source 1 maintains that "the paper showed a rise in life satisfaction over countries worldwide as GDP rose" (Source 1, line 23).') }
];

// Stems specifically for introducing a 2nd or 3rd piece of evidence.
// Every stem opens with an additive transition so the sentence connects back
// to the evidence that came before it.
const subsequentEvidenceQuoteStems = [
    { stem: 'Additionally, Source # notes that "______" (line #).', example: pairWithThesis('Additionally, Source 1 notes that "the paper showed a rise in life satisfaction over countries worldwide as GDP rose" (line 23).') },
    { stem: 'Furthermore, placeholder_someone points out that "______" (Source #, line #).', example: pairWithThesis('Furthermore, the author of Source 1 points out that "the paper showed a rise in life satisfaction over countries worldwide as GDP rose" (Source 1, line 23).') },
    { stem: 'Moreover, placeholder_someone asserts that "______" (Source #, line #).', example: pairWithThesis('Moreover, the author of Source 3 asserts that "Having enough money means no anxiety when shopping at the grocery store" (Source 3, line 9).') },
    { stem: 'In addition, placeholder_someone reminds us that "______" (Source #, line #).', example: pairWithThesis('In addition, Researcher Grant Donnelly reminds us that "earning your wealth matters a lot" for happiness (Source 1, line 39).') },
    { stem: 'Also, placeholder_someone maintains that "______" (Source #, line #).', example: pairWithThesis('Also, Source 1 maintains that "the paper showed a rise in life satisfaction over countries worldwide as GDP rose" (Source 1, line 23).') },
    { stem: 'Likewise, as placeholder_someone puts it, "______" (Source #, line #).', example: pairWithThesis('Likewise, as Paulette Perhach puts it, "the paper showed a rise in life satisfaction over countries worldwide as GDP rose" (Source 1, line 23).') },
    { stem: 'Plus, placeholder_someone cites the fact that "______" (Source #, line #).', example: pairWithThesis('Plus, Paulette Perhach cites the fact that "the paper showed a rise in life satisfaction" across many different countries (Source 1, line 23).') },
    { stem: 'Furthermore, a powerful supportive point is that "______" (Source #, line #).', example: pairWithThesis('Furthermore, a powerful supportive point is that "spending money on experiences will give you many moments of happiness" (Source 3, line 15).') },
    { stem: 'Additionally, it is important to keep in mind that "______" (Source #, line #).', example: pairWithThesis('Additionally, it is important to keep in mind that "spending money on experiences will give you many moments of happiness" (Source 3, line 15).') },
    { stem: 'Moreover, as evidenced by placeholder_evidence~type, "______" (Source #, line #).', example: pairWithThesis('Moreover, as evidenced by a psychological study, "positive memories stay with you longer than material objects" (Source 3, line 15).') },
    { stem: 'In addition, it is difficult to argue with facts such as "____" (Source #, line #).', example: pairWithThesis('In addition, it is difficult to argue with facts such as "life rating has no dropping off" as income increases (Source 1, line 31).') },
    { stem: 'Also, the evidence shows that "______" (Source #, line #).', example: pairWithThesis('Also, the evidence shows that "life satisfaction rose as GDP rose" (Source 1, line 23).') },
    { stem: 'Furthermore, placeholder_someone endorses the idea because "______" (Source #, line #).', example: pairWithThesis('Furthermore, the developmental psychologist Robert Kenny endorses the idea because "These people don\'t have to worry about whether they\'ll have enough to make the mortgage payment, and they feel very fortunate" (Source 2, lines 55-56).') },
    { stem: 'Moreover, for confirmation of this argument, "____" (Source #, line #).', example: pairWithThesis('Moreover, for confirmation of this argument, "life satisfaction rose as GDP rose" (Source 1, line 23).') },
    { stem: 'Additionally, placeholder_someone warns that "______" (Source #, line #).', example: pairWithThesis('Additionally, Rampton warns that "the experiences you pay for should be ones that you genuinely enjoy, not just things that society values" (Source 3, lines 17-18).') },
    { stem: 'Equally important, Source # states that "______" (line #).', example: pairWithThesis('Equally important, Source 1 states that "the paper showed a rise in life satisfaction over countries worldwide as GDP rose" (line 23).') },
    { stem: 'Along with this, placeholder_someone provides further justification: "______" (Source #, line #).', example: pairWithThesis('Along with this, Paulette Perhach provides further justification: "the paper showed a rise in life satisfaction over countries worldwide as GDP rose" (Source 1, line 23).') },
    { stem: 'In addition, as Source # puts it, "______" (line #).', example: pairWithThesis('In addition, as Source 1 puts it, "the paper showed a rise in life satisfaction over countries worldwide as GDP rose" (line 23).') },
    { stem: 'Moreover, Source # notes that "______" (line #).', example: pairWithThesis('Moreover, Source 3 notes that "spending money on experiences will give you many moments of happiness" (line 15).') },
];

const counterQuoteStems = [
    { stem: 'A naysayer might suggest, "______________" (Source #, line #).', example: pairWithThesis('A naysayer might suggest, "money doesn\'t make your family happy because you have to give them time" (Source 2, line 8).') },
    { stem: 'Opponents might argue that "______________" (Source #, line #).', example: pairWithThesis('Opponents might argue that "money is not everything" (Source 2, line 15).') },
    { stem: 'Some people are swayed by evidence such as this: “______” (Source #, line #). ', example: pairWithThesis('Some people are swayed by evidence such as this: "children would be treated by others and stereotyped as rich kids" (Source 2, line 11).')},
    { stem: 'Dissenters would declare that “______” (Source #, line #).', example: pairWithThesis('Dissenters would declare that "happiness satiates fully at an annual income of 75000" (Source 1, line 11).') },
    { stem: 'Admittedly, many argue that “______” (Source #, line #). ', example: pairWithThesis('Admittedly, many argue that "you have to give them time" to have a happy family (Source 2, line 8).')},
    { stem: 'The opposition might respond, “______” (Source #, line #).', example: pairWithThesis('The opposition might respond, "money doesn\'t make your family happy" (Source 2, line 8).') },
    { stem: 'Adversaries are quick to note that “_______” (Source #, line #).', example: pairWithThesis('Adversaries are quick to note that "very specific concerns" come with being wealthy (Source 2, line 11).') },
    { stem: 'Some might disagree, pointing out that "______________" (Source #, line #).', example: pairWithThesis('Some might disagree, pointing out that "money cannot buy happiness" (Source 1, line 3).') },
    { stem: 'One interesting but ultimately (( pick one: false / weak / misleading )) point is that “____” (Source #, line #).', example: pairWithThesis('One interesting but ultimately weak point is that "happiness stops increasing at 75,000" (Source 1, line 11).') },
    { stem: 'Critics of this view often claim that "______________" (Source #, line #).', example: pairWithThesis('Critics of this view often claim that "money is not everything" (Source 2, line 15).') }
];

// Stems for introducing a 2nd or 3rd piece of counter-evidence.
// Opens with an additive transition but deliberately avoids language that sounds
// approving (e.g. "Equally important") since the student disagrees with this side.
const subsequentCounterEvidenceQuoteStems = [
    { stem: 'Additionally, placeholder_someone argues that "______" (Source #, line #).', example: pairWithThesis('Additionally, Source 2 argues that "money doesn\'t make your family happy because you have to give them time" (Source 2, line 8).') },
    { stem: 'Furthermore, placeholder_someone insists that "______" (Source #, line #).', example: pairWithThesis('Furthermore, Source 2 insists that "children would be treated by others and stereotyped as rich kids" (Source 2, line 11).') },
    { stem: 'Moreover, placeholder_someone claims that "______" (Source #, line #).', example: pairWithThesis('Moreover, Source 1 claims that "happiness satiates fully at an annual income of 75000" (Source 1, line 11).') },
    { stem: 'In addition, placeholder_someone maintains that "______" (Source #, line #).', example: pairWithThesis('In addition, Source 2 maintains that "money is not everything" for a happy family (Source 2, line 15).') },
    { stem: 'Also, placeholder_someone warns that "______" (Source #, line #).', example: pairWithThesis('Also, Source 2 warns that "very specific concerns" arise for people who have too much money (Source 2, line 11).') },
    { stem: 'Likewise, placeholder_someone points out that "______" (Source #, line #).', example: pairWithThesis('Likewise, Source 1 points out that "happiness stops increasing at 75,000" a year (Source 1, line 11).') },
    { stem: 'Plus, placeholder_someone contends that "______" (Source #, line #).', example: pairWithThesis('Plus, Source 2 contends that "money cannot buy happiness" on its own (Source 2, line 15).') },
    { stem: 'Furthermore, some people are swayed by evidence such as this: "______" (Source #, line #).', example: pairWithThesis('Furthermore, some people are swayed by evidence such as this: "children would be treated by others and stereotyped as rich kids" (Source 2, line 11).') },
    { stem: 'Additionally, placeholder_someone reminds us that "______" (Source #, line #).', example: pairWithThesis('Additionally, Source 2 reminds us that "money doesn\'t make your family happy" (Source 2, line 8).') },
    { stem: 'Moreover, critics of this view often cite "______" (Source #, line #).', example: pairWithThesis('Moreover, critics of this view often cite "happiness satiates fully at an annual income of 75000" (Source 1, line 11).') },
    { stem: 'In addition, dissenters would declare that "______" (Source #, line #).', example: pairWithThesis('In addition, dissenters would declare that "money is not everything" for a happy family (Source 2, line 15).') },
    { stem: 'Also, placeholder_someone complains that "______" (Source #, line #).', example: pairWithThesis('Also, Source 2 complains that "very specific concerns" arise when families become wealthy (Source 2, line 11).') },
    { stem: 'Along with this, opponents might argue that "______" (Source #, line #).', example: pairWithThesis('Along with this, opponents might argue that "money cannot buy happiness" (Source 2, line 15).') },
    { stem: 'Furthermore, another naysayer might suggest that "______" (Source #, line #).', example: pairWithThesis('Furthermore, another naysayer might suggest that "you have to give them time" to have a happy family (Source 2, line 8).') },
    { stem: 'In addition, adversaries are quick to note that "______" (Source #, line #).', example: pairWithThesis('In addition, adversaries are quick to note that "very specific concerns" come with being wealthy (Source 2, line 11).') },
    { stem: 'Plus, some might disagree, pointing to "______" (Source #, line #).', example: pairWithThesis('Plus, some might disagree, pointing to "happiness satiates fully at an annual income of 75000" (Source 1, line 11).') },
    { stem: 'Moreover, this side also appeals to evidence such as "______" (Source #, line #).', example: pairWithThesis('Moreover, this side also appeals to evidence such as "children would be treated by others and stereotyped as rich kids" (Source 2, line 11).') },
];

export const preRevisionCheckStep: Step = {
  id: 'pre_revision_check',
  title: 'Basic Checks',
  instruction: "Let's check a few things before you start revising. That will help make sure the app can support you correctly, and it builds good habits for you."
};

export const spacesCheckStep: Step = { 
  id: 'spaces_check', 
  title: 'Spaces', 
  instruction: 'Check the highlighted parts. The punctuation marks may have an incorrect space BEFORE a punctuation mark or a missing space AFTER them.' 
};

export const capitalizationCheckStep: Step = { 
  id: 'capitalization_check', 
  title: 'Capitalization', 
  instruction: 'All complete sentences start with a capital letter. Check whether you need to capitalize any of these letters.\n\nIf you skip this step, the other checking steps may not work correctly.' 
};

export const flowCheckStep: Step = { 
  id: 'flow_check', 
  title: 'Check the Flow', 
  instruction: 'Look for the arrow. Do you need to add a transition after the arrow to help the yellow sentence connect to the sentence before it?' 
};
const repetitionCheckStep: Step = { id: 'repetition_check', title: 'Check for Repetitiveness', instruction: 'Let\'s check your draft for words that are repeated too often.' };
export const argumentativeCheckStep: Step = { id: 'argumentative_check', title: 'Check Quotation Marks and Citations', instruction: 'Check that you have quotation marks before AND after every quote you used, and check that you cited where each quote came from.' };

export const initialCheckingSequence: Step[] = [preRevisionCheckStep, spacesCheckStep, capitalizationCheckStep, argumentativeCheckStep];
export const finalCheckingSequence: Step[] = [flowCheckStep, repetitionCheckStep];
const checkingSequence: Step[] = [...initialCheckingSequence, ...finalCheckingSequence];

export const standardEvidence3Steps: Step[] = [
    { id: 'evidence3', title: 'Introduce Evidence #3', instruction: 'Introduce your third piece of evidence.', revisionQuestions: ["Does the whole sentence, including your introduction starter, make sense and flow?", "Does this evidence directly support your reason and fit in this paragraph?", "Is this in the right spot WITHIN the paragraph? (Think about whether it would make more sense as the first or second quote.)", "Check the source. Did you write the quote exactly as it is in the source?", "Is the quote short enough? (If it is long, cut some words and replace them with an ellipsis, or format it as a block quote.)", "Did you add the citation in the right spot?"], acronymLetter: 'I', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some more quote introductions", stems: subsequentEvidenceQuoteStems } ] },
    { id: 'analyze3', title: 'Analyze Evidence #3', instruction: 'Analyze this third piece of evidence. Different people see evidence in different ways. Show the reader WHY you think this evidence supports YOUR side. Do not just repeat the evidence; share your thought process.', stepType: 'analysis', revisionQuestions: ["So what? Did you explain why this matters?", "Did you connect this quote clearly to your topic sentence?", "Is everything in the quote and your explanation clear and easy to understand?", "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?", "Something can be obvious to us but not to others. Did you spell out everything the reader needs, like why something is good or bad?"], acronymLetter: 'D', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
];

export const counterEvidence3Steps: Step[] = [
    { id: 'evidence_counter_3', title: 'Introduce Counter-Evidence #3', instruction: 'Introduce a third piece of evidence for the other side.', revisionQuestions: ["Is it clear that this is what the OTHER side believes?", "Did you include an accurate citation of the source?", "Are you positive you understood the quote correctly? If you are unsure, get support so you can be confident this really is a counterargument.", "Is your evidence introduction different from the ones you already used?"], acronymLetter: 'I', acronymTooltip: 'Important evidence for the other side', suggestions: [{ purpose: "Some counterargument quote introductions", stems: subsequentCounterEvidenceQuoteStems }] },
    { id: 'rebuttal_3', title: 'Rebut Evidence #3', stepType: 'rebuttal', instruction: 'Knock down this third point.', revisionQuestions: rebuttalRevisionQuestions, acronymLetter: 'D', acronymTooltip: 'Detailed explanation (Rebuttal)', suggestions: rebuttalSuggestions },
];

export const mixedStandardEvidence1: Step[] = [
    { id: 'evidence1', title: 'Introduce Evidence #1', instruction: 'Introduce your first piece of evidence.', revisionQuestions: ["Does the whole sentence, including your introduction starter, make sense and flow?", "Does this evidence directly support your reason and fit in this paragraph?", "Is this the best quote to put first in the paragraph? (Think about whether to switch it with another quote and analysis section.)", "Check the source. Did you write the quote exactly as it is in the source?", "Is the quote short enough? (If it is long, cut some words and replace them with an ellipsis, or format it as a block quote.)", "Did you add the citation in the right spot?"], acronymLetter: 'I', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some quote introductions", stems: standardQuoteStems } ] },
    { id: 'analyze1', title: 'Analyze Evidence #1', instruction: 'Analyze it. Different people see evidence in different ways. Show the reader WHY you think this evidence supports YOUR side. Do not just repeat the evidence; share your thought process.', stepType: 'analysis', revisionQuestions: ["So what? Did you explain why this matters?", "Did you connect this to your claim?", "Did you connect this to your reason?",  "Is everything in the quote and your explanation clear and easy to understand?", "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?", "Something can be obvious to us but not to others. Did you spell out everything the reader needs, like why something is good or bad?", "Did you help the reader understand the evidence, for example by giving an example or comparing it to something?"], acronymLetter: 'D', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
];

export const mixedCounterEvidence1: Step[] = [
    { id: 'evidence_counter_1', title: 'Introduce Counter-Evidence #1', instruction: 'Introduce evidence for the other side.', revisionQuestions: ["Did you make it clear that this is the other side's view?", "Are you sure you understood the quote right, and it really is from the other side?", "Does this counterargument have something to do with the rest of this paragraph?", "Is your citation correct?", ], acronymLetter: 'I', acronymTooltip: 'Important evidence (for the other side)', suggestions: [{ purpose: "Counter-evidence introductions", stems: counterQuoteStems }] },
    { id: 'rebuttal_1', title: 'Rebuttal #1', stepType: 'rebuttal', instruction: 'Explain why this point is wrong or weak.', revisionQuestions: rebuttalRevisionQuestions, acronymLetter: 'D', acronymTooltip: 'Detailed explanation (Rebuttal)', suggestions: rebuttalSuggestions },
];

export const mixedStandardEvidence2: Step[] = [
    { id: 'evidence2', title: 'Introduce Evidence #2', instruction: 'Introduce your second piece of evidence.', revisionQuestions: ["Is this evidence different from the first piece? Does it add something new even though they are connected?", "Does the whole sentence, including your introduction starter, make sense and flow?", "Are your quotes in the best order? (Think about whether this quote and analysis section should come before the first one.)", "Check the source. Did you write the quote exactly as it is in the source?", "Is the quote short enough? (If it is long, cut some words and replace them with an ellipsis, or format it as a block quote.)", "Did you add the citation in the right spot?"], acronymLetter: '', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some more quote introductions", stems: subsequentEvidenceQuoteStems } ] },
    { id: 'analyze2', title: 'Analyze Evidence #2', instruction: 'Analyze it. Different people see evidence in different ways. Show the reader WHY you think this evidence supports YOUR side. Do not just repeat the evidence; share your thought process.', stepType: 'analysis', revisionQuestions: ["So what? Did you explain why this matters?", "Did you connect this to your claim?", "Did you connect this to your reason?",  "Is everything in the quote and your explanation clear and easy to understand?", "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?", "Something can be obvious to us but not to others. Did you spell out everything the reader needs, like why something is good or bad?", "Did you help the reader understand the evidence, for example by giving an example or comparing it to something?", "Did you explain the significance of this detail?", "Is it clear how it supports your reason?"], acronymLetter: '', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
];

export const mixedCounterEvidence2: Step[] = [
    { id: 'evidence_counter_2', title: 'Introduce Counter-Evidence #2', instruction: 'Introduce a second piece of evidence for the other side.', revisionQuestions: ["Does this state a specific argument from the other side?", "Did you make it obvious this is NOT your side, from how you introduced it?", "If a specific group or organization makes this argument (like parents, doctors, students, the government, the ACLU...), did you mention them?", "Is your citation correct?"], acronymLetter: '', acronymTooltip: 'Important evidence (for the other side)', suggestions: [{ purpose: "Counter-evidence introductions", stems: subsequentCounterEvidenceQuoteStems }] },
    { id: 'rebuttal_2', title: 'Rebuttal #2', stepType: 'rebuttal', instruction: 'Explain why this second point is also incorrect.', revisionQuestions: rebuttalRevisionQuestions, acronymLetter: '', acronymTooltip: 'Detailed explanation (Rebuttal)', suggestions: rebuttalSuggestions },
];

export const mixedForceCounterSteps: Step[] = [
    { id: 'evidence_counter_forced', title: 'Introduce Counter-Evidence', instruction: 'Introduce a piece of evidence for the other side.', revisionQuestions: ["Did you use words to make it clear this is NOT your side?", "Did you present the counterargument fairly? Don't twist their words or make their idea seem dumber than it really is.", "Is this evidence related to the topic sentence and the point of the paragraph?", "Does the whole sentence flow like a regular sentence, including both the introduction and the quote?", "Is your citation correct and in the right spot?"], acronymLetter: 'I', acronymTooltip: 'Important evidence (for the other side)', suggestions: [{ purpose: "Counter-evidence introductions", stems: counterQuoteStems }] },
    { id: 'rebuttal_forced', title: 'Rebuttal', stepType: 'rebuttal', instruction: 'Explain why this point is wrong or weak.', revisionQuestions: rebuttalRevisionQuestions, acronymLetter: 'D', acronymTooltip: 'Detailed explanation (Rebuttal)', suggestions: rebuttalSuggestions },
];

const sharedBody3TopicSentenceSteps = [
    { id: 'topic_sentence', title: 'Topic Sentence', instruction: 'Start with a topic sentence for your third reason.', revisionQuestions: ["Does this introduce a brand new reason that is different from other paragraphs?", "Is the topic sentence clear and strong?", "Is the sentence free of extra details, such as quotes? (If not, split it up.)"], acronymLetter: 'T', acronymTooltip: 'Topic introduction', suggestions: [{ purpose: "Topic sentence examples", stems: [ 
        { stem: "A third reason placeholder_topic is ((pick one: harmful / helpful / unhelpful / healthy / unhealthy / useful / useless / necessary / unnecessary / the right move / the wrong move)) is ____.", example: pairWithThesis("A third reason money is helpful is that it allows families to travel and see the world together.") },
      { stem: "Finally, placeholder_reason demonstrates that placeholder_claim.", example: pairWithThesis("Finally, the ability to collect precious family memories demonstrates that money can buy happiness.") },
      { stem: "Third, because of placeholder_reason, placeholder_claim.", example: pairWithThesis("Third, because of the opportunities it gives to young people in a family, money can buy happiness.") },
        { stem: "In addition to previous points, placeholder_claim is true because placeholder_reason.", example: pairWithThesis("In addition to previous points, money can buy happiness because a higher income ensures that children have every opportunity to succeed.") },
        { stem: "Last but not least, placeholder_reason makes it clear that placeholder_claim.", example: pairWithThesis("Last but not least, financial stability makes it clear that money can indeed buy a version of happiness.") },
        { stem: "Finally, we must consider how placeholder_topic is ((pick one: harmful / helpful / unhelpful / healthy / unhealthy / useful / useless / necessary / unnecessary / the right move / the wrong move)) due to ____.", example: pairWithThesis("Finally, we must consider how money is helpful due to the way it allows us to support charities and help others.") }
    ] }] }
];

export const thirdReasonSteps: Step[] = [
    ...sharedBody3TopicSentenceSteps,
    { id: 'evidence1', title: 'Introduce Evidence #1', instruction: 'Introduce your first piece of evidence.', revisionQuestions: ["Is the citation accurate and in the right spot?", "Did you introduce the quote smoothly?", "Does the whole sentence, including your introduction starter, make sense and flow?", "Does this evidence directly support your reason and fit in this paragraph?", "Is this the best quote to put first in the paragraph? (Think about whether to switch it with another quote and analysis section.)", "Check the source. Did you write the quote exactly as it is in the source?", "Is the quote short enough? (If it is long, cut some words and replace them with an ellipsis, or format it as a block quote.)"], acronymLetter: 'I', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some quote introductions", stems: standardQuoteStems } ] },
    { id: 'analyze1', title: 'Analyze Evidence #1', instruction: 'Analyze it. Different people see evidence in different ways. Show the reader WHY you think this evidence supports YOUR side. Do not just repeat the evidence; share your thought process.', stepType: 'analysis', revisionQuestions: ["So what? Why does this specific evidence matter?", "Did you connect it back to the reason in your topic sentence?", "Is everything in the quote and your explanation clear and easy to understand?", "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?", "Something can be obvious to us but not to others. Did you spell out everything the reader needs, like why something is good or bad?"], acronymLetter: 'D', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
    { id: 'evidence2', title: 'Introduce Evidence #2', instruction: 'Introduce your second piece of evidence.', revisionQuestions: ["Is this evidence different from the first piece? Does it add something new even though they are connected?", "Does the whole sentence, including your introduction starter, make sense and flow?", "Are your quotes in the best order? (Think about whether this quote and analysis section should come before the first one.)", "Check the source. Did you write the quote exactly as it is in the source?", "Is the quote short enough? (If it is long, cut some words and replace them with an ellipsis, or format it as a block quote.)", "Did you add the citation in the right spot?", ], acronymLetter: '', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some more quote introductions", stems: subsequentEvidenceQuoteStems } ] },
    { id: 'analyze2', title: 'Analyze Evidence #2', instruction: 'Analyze this second piece of evidence. Different people see evidence in different ways. Show the reader WHY you think this evidence supports YOUR side. Do not just repeat the evidence; share your thought process.', stepType: 'analysis', revisionQuestions: ["So what? Why does this specific evidence matter?", "Did you connect it back to the reason in your topic sentence?", "Did you comment on what has happened or what might happen because of this?", "Is the analysis deep enough for someone else to understand your full thought process?", "Is everything in the quote and your explanation clear and easy to understand?", "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?"], acronymLetter: '', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
    { id: 'check_more_evidence_standard', title: 'More Evidence?', instruction: 'Do you want to add more evidence?', isCheckMoreEvidenceStep: true, moreEvidenceType: 'standard' },
    { id: 'conclusion_sentence', title: 'Concluding Sentence', instruction: 'Start with a transition, then restate your topic sentence in new words.', revisionQuestions: ["Did you avoid using the exact same words as your topic sentence?", "Is there a clear transition word or phrase at the start, with a comma after it?", "Does this give a sense of wrapping things up?"], stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End', suggestions: conclusionSentenceSuggestions },
    ...checkingSequence
];

export const mixedBody3Steps: Step[] = [
    ...sharedBody3TopicSentenceSteps,
    { id: 'mixed_evidence_choice_1', title: 'Evidence #1 Choice', instruction: 'Will you add evidence for your side or for the counterargument next?', acronymLetter: 'I', acronymTooltip: 'Important Evidence' },
    { id: 'mixed_evidence_choice_2', title: 'Evidence #2 Choice', instruction: 'Will you add evidence for your side or for the counterargument next?', acronymLetter: '', acronymTooltip: 'Important Evidence' },
    { id: 'check_mixed_evidence_final', title: 'More Evidence?', instruction: 'Do you want to add another piece of evidence?', acronymLetter: '' },
    { id: 'check_mixed_force_counter', title: 'Include Counterargument?', instruction: 'Did you mean to add a counterargument connected to this paragraph?', acronymLetter: '' },
    { id: 'conclusion_sentence', title: 'Concluding Sentence', instruction: 'Conclude the paragraph, reinforcing your reason.', revisionQuestions: ["Did you reinforce your reason clearly?", "Is there a strong closing thought?", "Did you avoid using the exact same wording as your topic sentence?", "Does the sentence reflect details from the paragraph without getting into them too deeply?"], stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End', suggestions: conclusionSentenceSuggestions },
    ...checkingSequence
];

export const counterArgumentSteps: Step[] = [
    { id: 'topic_sentence', title: 'Topic Sentence', instruction: 'Start by stating the opposing view, meaning the side you are NOT on.', revisionQuestions: ["Is it clear that this is the side you DISAGREE with?", "Is the counterargument stated clearly?", "Did you keep it short and general? If you included details or quotes, split up the sentence."], acronymLetter: 'T', acronymTooltip: 'Topic introduction', suggestions: [{ purpose: "Counter-argument topic sentences", stems: [ 
        { stem: "Some people argue that placeholder_counterargument.", example: pairWithThesis("Some people argue that money doesn't make your family happy because you have to give them time.") },
        { stem: "The opposing view suggests that placeholder_counterargument.", example: pairWithThesis("The opposing view suggests that wealth creates a 'rich kid' stereotype that can be harmful to children.") },
        { stem: "It is often claimed by others that placeholder_counterargument.", example: pairWithThesis("It is often claimed by others that happiness satiates, or stops growing, once you have enough for your basic needs.") },
        { stem: "A common argument against this position is that placeholder_counterargument.", example: pairWithThesis("A common argument against this position is that material items provide only short-term satisfaction.") }
    ] }] },
    { id: 'evidence_counter_1', title: 'Introduce Counter-Evidence #1', instruction: 'Introduce a piece of evidence that supports the opposing view.', revisionQuestions: ["Did you pick believable, solid evidence for the other side?", "Did you make sure that the evidence really is for the other side? Check any words you aren't sure of.", "If a specific person, group, or organization believes this, did you mention them?", "Did you cite the source?"], acronymLetter: 'I', acronymTooltip: 'Important evidence (for the other side)', suggestions: [{ purpose: "Counter-evidence introductions", stems: counterQuoteStems }] },
    { id: 'rebuttal_1', title: 'Rebuttal #1', stepType: 'rebuttal', instruction: 'Now, explain why this point is wrong or weak (rebuttal).', revisionQuestions: rebuttalRevisionQuestions, acronymLetter: 'D', acronymTooltip: 'Detailed explanation (Rebuttal)', suggestions: rebuttalSuggestions },
    { id: 'evidence_counter_2', title: 'Introduce Counter-Evidence #2', instruction: 'Introduce a second piece of evidence for the opposing view.', revisionQuestions: ["Is this a different idea from the first piece of evidence?", "Did you make sure that the evidence really is for the other side? Check any words you aren't sure of.", "If a specific person, group, or organization believes this, did you mention them?", "Did you use a correct, accurate citation?", "Does this evidence make sense as the second piece? (If not, switch it with the first evidence.)"], acronymLetter: '', acronymTooltip: 'Important evidence (for the other side)', suggestions: [{ purpose: "Counter-evidence introductions", stems: subsequentCounterEvidenceQuoteStems }] },
    { id: 'rebuttal_2', title: 'Rebuttal #2', stepType: 'rebuttal', instruction: 'Explain why this second point is also incorrect.', revisionQuestions: rebuttalRevisionQuestions, acronymLetter: '', acronymTooltip: 'Detailed explanation (Rebuttal)', suggestions: rebuttalSuggestions },
    { id: 'check_more_evidence_counter', title: 'More Evidence?', instruction: 'Do you want to add more evidence?', isCheckMoreEvidenceStep: true, moreEvidenceType: 'counter' },
    { id: 'conclusion_sentence_counter', title: 'Concluding Sentence', instruction: 'Wrap up by reinforcing your own claim.', revisionQuestions: ["Does this end on a strong note for YOUR side?", "Did you avoid seeming like you believe in both sides?", "Is the connection back to your thesis clear?"], stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End (Bring it back to your side)', suggestions: counterConclusionSuggestions },
    ...checkingSequence
];

export const mixedBody1Steps: Step[] = [
    { id: 'topic_sentence', title: 'Topic Sentence', instruction: 'Start with a topic sentence for your first reason.', revisionQuestions: ["Did you use a transition word or phrase that makes sense for a first paragraph?", "Is your first reason stated clearly?", "Does the reason come from your thesis statement?", "Did you make sure you used different wording from your thesis (even if you reused a key word or two)?", "Is this sentence free of details, like quotes? (If not, split it up.)"], acronymLetter: 'T', acronymTooltip: 'Topic introduction', suggestions: [{ purpose: "Topic sentence examples", stems: [ 
        { stem: "One reason to believe placeholder_claim is that placeholder_reason.", example: pairWithThesis("One reason to believe money can buy happiness is that it provides the resources for a higher quality of life.") },
              { stem: "First and foremost, placeholder_reason demonstrates that placeholder_claim.", example: pairWithThesis("First and foremost, lower stress over cost of living demonstrates that money can buy happiness.") },
      { stem: "Because of placeholder_reason, placeholder_claim.", example: pairWithThesis("Because of the affordability it provides for important resources, money can buy happiness.") },
        { stem: "In support of this claim, it is clear that placeholder_topic is ((pick one: harmful / helpful / useful / useless / necessary / unnecessary)) because placeholder_reason.", example: pairWithThesis("In support of this claim, it is clear that money is useful because it allows people to afford healthcare and safe housing.") },
        { stem: "The most significant reason why placeholder_topic is ((pick one: harmful / helpful / useful / useless / necessary / unnecessary)) involves ____.", example: pairWithThesis("The most significant reason why money is helpful involves the ability to pay for experiences that create lasting memories.") }
    ] }] },
    { id: 'mixed_evidence_choice_1', title: 'Evidence #1 Choice', instruction: 'Will you add evidence for your side or for the counterargument next?', acronymLetter: 'I', acronymTooltip: 'Important Evidence' },
    { id: 'mixed_evidence_choice_2', title: 'Evidence #2 Choice', instruction: 'Will you add evidence for your side or for the counterargument next?', acronymLetter: '', acronymTooltip: 'Important Evidence' },
    { id: 'check_mixed_evidence_final', title: 'More Evidence?', instruction: 'Do you want to add another piece of evidence?', acronymLetter: '' },
    { id: 'check_mixed_force_counter', title: 'Include Counterargument?', instruction: 'Did you mean to add a counterargument connected to this paragraph?', acronymLetter: '' },
    { id: 'conclusion_sentence', title: 'Concluding Sentence', instruction: 'Conclude the paragraph, reinforcing your reason.', revisionQuestions: ["Did you use a conclusive transition word or phrase?", "Did you reinforce your reason clearly?", "Is there a strong closing thought that connects to your thesis?", "Does your sentence reflect the rebuttal and analysis from your paragraph?"], stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End', suggestions: conclusionSentenceSuggestions },
    ...checkingSequence
];

export const mixedBody2Steps: Step[] = [
    { id: 'topic_sentence', title: 'Topic Sentence', instruction: 'Start with a topic sentence for your second reason.', revisionQuestions: ["Did you start with a transition word or phrase that goes with a second body paragraph?", "Is your second reason stated clearly?", "Is the reason different from the first paragraph's reason?", "Did you use different wording from the thesis statement, even if you repeated a key word or two?", "Does this sentence sound different enough from the first paragraph's topic sentence?", "Is this first sentence free of details like quotes? (If not, split it up.)"], acronymLetter: 'T', acronymTooltip: 'Topic introduction', suggestions: [{ purpose: "Topic sentence examples", stems: [ 
        { stem: "A second reason to agree that placeholder_claim is placeholder_reason.", example: pairWithThesis("A second reason to agree that money buys happiness is the way it increases a whole country's life satisfaction.") },
      { stem: "Moreover, placeholder_reason demonstrates that placeholder_claim.", example: pairWithThesis("Moreover, the difference in wealthier countries' happiness demonstrates that money can buy happiness.") },
      { stem: "It is also clear that placeholder_claim due to placeholder_reason.", example: pairWithThesis("It is also clear that money can buy happiness due to the nation-wide contentedness we see in wealthier countries.") },
        { stem: "Furthermore, placeholder_topic proves to be ((pick one: the right choice / the wrong choice)) in that ____.", example: pairWithThesis("Furthermore, money proves to be the right choice in that it reduces the stress caused by not being able to afford basic needs.") },
        { stem: "Another point to consider in support of placeholder_topic is placeholder_reason because ____.", example: pairWithThesis("Another point to consider in support of wealth is the freedom it gives people to choose their own path in life.") }
    ] }] },
    { id: 'mixed_evidence_choice_1', title: 'Evidence #1 Choice', instruction: 'Will you add evidence for your side or for the counterargument next?', acronymLetter: 'I', acronymTooltip: 'Important Evidence' },
    { id: 'mixed_evidence_choice_2', title: 'Evidence #2 Choice', instruction: 'Will you add evidence for your side or for the counterargument next?', acronymLetter: '', acronymTooltip: 'Important Evidence' },
    { id: 'check_mixed_evidence_final', title: 'More Evidence?', instruction: 'Do you want to add another piece of evidence?', acronymLetter: '' },
    { id: 'check_mixed_force_counter', title: 'Include Counterargument?', instruction: 'Did you mean to add a counterargument connected to this paragraph?', acronymLetter: '' },
    { id: 'conclusion_sentence', title: 'Concluding Sentence', instruction: 'Conclude the paragraph, reinforcing your reason.', revisionQuestions: ["Did you restate your point using fresh wording?", "Does it connect back to your main claim?", "Does the sentence reflect the rebuttal and analysis you did in this paragraph?", "Does it set up the reader for the next paragraph without giving away details?", "Does the sentence before it connect the evidence in the paragraph well enough? (If not, add a sentence.)"], stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End', suggestions: conclusionSentenceSuggestions },
    ...checkingSequence
];

export const restateBody1Suggestions = [
    { purpose: "Start with a transition", stems: [
        { stem: "First of all," },
        { stem: "To reiterate," },
        { stem: "For one thing," },
        { stem: "In a word," },
        { stem: "In the first place," },
        { stem: "Specifically," },
        { stem: "To put it simply," }
    ] },
    { purpose: "Ways to reword main points", stems: [ 
        { stem: "[bold][italic]Use Synonyms[/italic][/bold]\nReplace some important words from your paragraph with synonyms.\nlink_thesaurus\n\n[bold]Example:[/bold]\nInstead of saying [color:blue]beneficial[/color], you could say [color:green]valuable[/color] or [color:green]helpful[/color].", example: pairWithThesis("Instead of 'Money is beneficial,' try 'A stable income is valuable.'") }, 
        { stem: "[bold][italic]Switch the Halves[/italic][/bold]\nIf the point has two parts, swap their order.\n\n[bold]Example:[/bold]\n[color:blue]Original:[/color] Claim C is true because of Reason R.\n[color:green]Revised:[/color] Reason R is why Claim C is definitely true.", example: pairWithThesis("Reason R is the main reason why Claim C is true.") }, 
        { stem: "[bold][italic]Compound Sentence[/italic][/bold]\nConnect your point to a larger idea using a word like 'since', 'as', or 'due to'.\n\n[bold]Example:[/bold]\n[color:blue]Original:[/color] Exercise is good.\n[color:green]Revised:[/color] Exercise is good [color:green]since[/color] it helps your heart.", example: pairWithThesis("Money is good since it helps your future.") }, 
        { stem: "[bold][italic]Action Check[/italic][/bold]\nInstead of an adjective phrase, use a verb phrase.\n\n[bold]Example:[/bold]\n[color:blue]Original:[/color] The policy is [color:blue]very effective[/color].\n[color:green]Revised:[/color] The policy [color:green]produces results[/color].", example: pairWithThesis("Instead of 'Having money is helpful,' try 'Financial safety produces results.'") } 
    ] }
];

export const restateBody2Suggestions = [
    { purpose: "Start with a transition", stems: [
        { stem: "Additionally," },
        { stem: "Plus," },
        { stem: "Secondly," },
        { stem: "Equally important," },
        { stem: "Furthermore," },
        { stem: "Moreover," },
        { stem: "Along with this," }
    ] },
    { purpose: "Ways to reword main points", stems: restateBody1Suggestions[1].stems }
];

export const restateBody3Suggestions = [
    { purpose: "Start with a transition", stems: [
        { stem: "Finally," },
        { stem: "Lastly," },
        { stem: "Thirdly," },
        { stem: "On top of this," },
        { stem: "Above all," },
        { stem: "Most importantly," },
        { stem: "Of course," }
    ] },
    { purpose: "Ways to reword main points", stems: restateBody1Suggestions[1].stems }
];

const restateMainPointsSuggestions = restateBody1Suggestions;

const endWithBangSuggestions = [
    { purpose: "Call to Action", stems: [
        { stem: "The argument above, that placeholder_claim, is just a starting point: placeholder_group~of~people should also work to ___.", example: pairWithThesis("The argument above, that money can buy happiness, is just a starting point: our society should also work to ensure everyone has enough to thrive.") },
        { stem: "I urge that we immediately placeholder_suggested~action so that ___.", example: pairWithThesis("I urge that we immediately value experiences over objects so that we can find true joy.") },
        { stem: "The next steps are simple but not easy: ((pick one: we / you / everyone)) must placeholder_suggested~action to make sure that ___.", example: pairWithThesis("The next steps are simple but not easy: everyone must focus on building stability to make sure that their families are safe.") },
        { stem: "So the next time you think about ___, remember to placeholder_suggested~action instead.", example: pairWithThesis("So the next time you think about a high-paying job, remember to value your free time instead.") },
        { stem: "It is time for placeholder_group~of~people to take placeholder_topic seriously so that all may enjoy placeholder_big~important~idea.", example: pairWithThesis("It is time for our community to take GDP growth seriously so that all may enjoy a high quality of life.") }
    ] },
    { purpose: "Connect to a Big Idea", stems: [
        { stem: "Placeholder_topic matters deeply because ___.", example: pairWithThesis("Money matters deeply because it determines if a person has access to the basic needs of a healthy life.") },
        { stem: "Placeholder_topic is so important to placeholder_group~of~people because the debate does not end here in the battle for placeholder_big~important~idea.", example: pairWithThesis("Financial safety is so important to families because the debate does not end here in the battle for a better quality of life.") },
        { stem: "Though this debate may appear trivial compared to other events in the world today, in fact it is just as important because ___.", example: pairWithThesis("Though this debate may appear trivial compared to other events in the world today, in fact it is just as important because it determines how we raise the next generation.") },
        { stem: "Anyone who cares about placeholder_big~important~idea can see that our path to protecting it starts with placeholder_claim.", example: pairWithThesis("Anyone who cares about well-being can see that our path to protecting it starts with ensuring basic physical needs are met.") },
        { stem: "Placeholder_big~important~idea absolutely depends on this choice; after all, ___.", example: pairWithThesis("Future happiness absolutely depends on this choice; after all, you only have one life to live.") },
        { stem: "This is not an isolated debate. It is inextricably linked to conversations about placeholder_big~important~topic, because ___.", example: pairWithThesis("This is not an isolated debate. It is inextricably linked to conversations about the global economy, because wealth determines opportunities.") }
    ] },
    { purpose: "Echo the Hook", stems: [
        { stem: "Just as ___, we can now see that ___.", example: pairWithThesis("Just as I asked at the beginning whether money could buy happiness, we can now see that, used wisely, it absolutely can.") },
        { stem: "Looking back at ___, it is clear that ___.", example: pairWithThesis("Looking back at the question I opened with, it is clear that the link between financial security and happiness is undeniable.") },
        { stem: "Remember when I asked ___? Now the answer is clear: ___.", example: pairWithThesis("Remember when I asked whether a paycheck could buy a smile? Now the answer is clear: with the right priorities, it can.") },
        { stem: "The same ___ that opened this essay now has a clear answer: ___.", example: pairWithThesis("The same question that opened this essay now has a clear answer: money, when used for security and experience, does buy happiness.") },
        { stem: "As I mentioned at the start, ___ — and everything in this essay proves it.", example: pairWithThesis("As I mentioned at the start, money's value depends on how you use it — and everything in this essay proves it.") }
    ] },
    { purpose: "Look to the Future", stems: [
        { stem: "May this be a warning to us all: if we do not placeholder_suggested~action, it is likely that placeholder_consequence~or~result.", example: pairWithThesis("May this be a warning to us all: if we do not take financial stability seriously, it is likely that stress levels will continue to rise globally.") },
        { stem: "Unless placeholder_group~of~people devote attention to this issue, it is inevitable that placeholder_consequence~or~result, hurting everyone.", example: pairWithThesis("Unless society devotes attention to this issue, it is inevitable that poverty will continue to cause widespread unhappiness, hurting everyone.") },
        { stem: "What will be next, if we make the wrong choice here? Perhaps nothing, but I fear placeholder_consequence~or~result.", example: pairWithThesis("What will be next, if we make the wrong choice here? Perhaps nothing, but I fear we will lose the chance to build a truly satisfied world.") },
        { stem: "Solving this question will be the first step to securing placeholder_big~important~idea once and for all.", example: pairWithThesis("Solving this question will be the first step to securing life satisfaction once and for all.") },
        { stem: "By accomplishing this, society takes a great leap toward improving the lives of placeholder_group~of~people everywhere.", example: pairWithThesis("By accomplishing this, society takes a great leap toward improving the lives of citizens everywhere.") }
    ] }
];

export const content: Record<ParagraphType, ParagraphContent> = {
  introduction: {
    title: 'Introduction Paragraph',
    steps: [
      { id: 'hook', title: 'Hook Your Reader', instruction: "Let's start with a hook to grab your reader's attention. A good hook makes someone want to keep reading.", revisionQuestions: ["Is your hook interesting? Would it grab YOUR attention?", "Does the hook transition smoothly into the next sentence? (If not, extend the hook with another sentence or two.)", "Is the hook short and snappy, with no extra words?", "Does the hook clearly relate to your essay topic?"], acronymLetter: 'A', acronymTooltip: 'Attention getter (hook)', suggestions: [ 
        { purpose: "Ask an interesting question", stems: [
            { stem: "What if the world placeholder_did~something?", example: pairWithThesis("What if the world cared about memories more than money?") }, 
            { stem: "Have you ever considered ___?", example: pairWithThesis("Have you ever considered if a high salary is actually the key to a joyful life?") }, 
            { stem: "Where should we draw the line between ___ and ___?", example: pairWithThesis("Where should we draw the line between seeking financial security and being greedy?") }, 
            { stem: "When they hear placeholder_topic, most people think ___, but is that really true?", example: pairWithThesis("When they hear the word 'wealthy,' most people think of happiness, but is that really true?") }
        ] }, 
        { purpose: "Make a strong statement", stems: [
            { stem: "___ does more harm than good.", example: pairWithThesis("A high salary does more harm than good if it leads to a life filled with stress instead of joy.") }, 
            { stem: "It's not about ___, it's about ___.", example: pairWithThesis("It's not about how much you make, it's about what you do with it.") }, 
            { stem: "___ will never happen unless ___.", example: pairWithThesis("A happy family will never happen unless you give them your time.") }
        ] }, 
        { purpose: "Use a surprising fact or statistic", stems: [
            { stem: "Shocking though it may seem, placeholder_number % of people ___.", example: pairWithThesis("Shocking though it may seem, research shows that happiness levels stop increasing once a person makes $75,000 a year.") }, 
            { stem: "Nearly placeholder_number % of ___ will never ___.", example: pairWithThesis("Nearly 100% of people will never find true joy if they only focus on buying things.") }, 
            { stem: "Each year, over placeholder_number people will ___.", example: pairWithThesis("Each year, over 7 billion people will have to decide what matters most: money or memories.") }
        ] }, 
        { purpose: "Tell a mini-story (anecdote)", stems: [
            { stem: "One day, I...", example: pairWithThesis("One day, I realized that the toys I bought with my allowance didn't make me as happy as the time I spent at the beach.") }, 
            { stem: "The first time I...", example: pairWithThesis("The first time I saw a 'rich kid' being stereotyped, I realized that money comes with its own set of problems.") }, 
            { stem: "I can still remember the exact moment when...", example: pairWithThesis("I can still remember the exact moment when I realized that a vacation stayed with me much longer than a new video game.") }
        ] }, 
        { purpose: "Describe the current situation or an imagined future", stems: [
            { stem: "Imagine a world where ___.", example: pairWithThesis("Imagine a world where every person had enough money to be safe, healthy, and happy.") }, 
            { stem: "Wouldn't it be nice if ___?", example: pairWithThesis("Wouldn't it be nice if we spent our money on experiences instead of just stuff?") }, 
            { stem: "Picture this: ___.", example: pairWithThesis("Picture this: a family sitting together, laughing, without worrying about a single bill.") }
        ] } 
      ] },
      { id: 'bridge_intro', title: 'The Bridge', instruction: `The bridge section connects your hook to your thesis statement. It often includes background info (so the reader knows what you are talking about), a summary of the debate people have been having, and an introduction to the counterargument (the side you will argue against). Those parts can go in different orders.\n\nTo get ideas, click the part you will start with.`, acronymTooltip: 'Bridge' },
      { id: 'bridge_background', title: 'Bridge: Background Info', instruction: "Provide some necessary background information. What does your reader need to know to understand what your essay will be about?", revisionQuestions: ["Is the background info relevant to your argument, with no important history missing?", "Did you define key terms so that the reader knows what you are really arguing?", "Did you select background information with your claim in mind, including the facts readers need to know so that they will believe you?"], acronymLetter: 'B', acronymTooltip: 'Bridge / background', suggestions: [ { purpose: "Give background information", stems: [ { stem: "The definition of placeholder_topic is ___.", example: pairWithThesis("The definition of money in this debate is physical wealth used to buy goods and services.") }, { stem: "placeholder_topic means ___.", example: pairWithThesis("GDP means Gross Domestic Product, which is a way to measure how much money a whole country is making.") }, { stem: "The history of placeholder_topic includes ___.", example: pairWithThesis("The history of this debate includes various studies on how wealth affects the satisfaction of its citizens.") }, { stem: "Over time, ___.", note: "State how something has changed or stayed the same over the years.", example: pairWithThesis("Over time, researchers have found that while money helps at first, it doesn't solve every problem.") }, { stem: "It is vital to remember that ___.", note: "State an important fact about the topic.", example: pairWithThesis("It is vital to remember that people need money for basics like food and shelter before they can focus on anything else.") } ] } ] },
      { id: 'bridge_debate', title: 'Bridge: Sum Up the Debate', instruction: "Identify the topic that people are arguing about; point out what is being debated.", revisionQuestions: ["Is it clear exactly what people are arguing about?", "Did you stay on topic? The debate should basically be a restatement of the essay question if there was one.", "Did you use a word like 'dispute,' 'controversial,' or 'debate'?", "Did you keep it general in this sentence? For example, 'ongoing dispute over school uniforms,' not 'some believe schools should require uniforms.'"], acronymTooltip: 'Bridge / background', suggestions: [ { purpose: "Sum up the debate", stems: [ { stem: "In conversations about placeholder_topic, a noteworthy dispute is ___.", example: pairWithThesis("In conversations about wealth, a noteworthy dispute is whether a high income actually leads to a better life.") }, { stem: "In the field of placeholder_topic, there is dissension over ___.", example: pairWithThesis("In the field of psychology, there is dissension over whether material goods can provide long-term happiness.") }, { stem: "In discussions of placeholder_topic, a perennial debate has been ___.", example: pairWithThesis("In discussions of economics, a perennial debate has been the relationship between GDP and life satisfaction.") }, { stem: "Recently, everyone is asking if placeholder_claim or placeholder_counterclaim.", example: pairWithThesis("Recently, everyone is asking if money truly buys happiness or if it simply creates new problems for families.") }, { stem: "For those interested in placeholder_topic, an important question is: placeholder_restate_the_question.", example: pairWithThesis("For those interested in quality of life, an important question is: can a person be truly happy without a large bank account?") }, { stem: "There has been an ongoing debate about whether placeholder_claim.", example: pairWithThesis("There has been an ongoing debate about whether a salary of $75,000 is the 'tipping point' for emotional well-being.") }, { stem: "Recently, controversy has sprung up about placeholder_topic.", example: pairWithThesis("Recently, controversy has sprung up about the way children of wealthy families are treated.") } ] } ] },
      { id: 'bridge_counter', title: 'Bridge: Introduce the Counterargument', instruction: "Specifically introduce the side you're going to argue against. What is their main claim?", revisionQuestions: ["Did you present the other side's claim fairly?", "Did you use words to make it clear that this is the view you will DISAGREE with?", "Did you give a specific reason or argument from the other side?", "Is the move from the counterargument to your thesis smooth? (You can BRIEFLY rebut the argument first, but do not get too detailed in the introduction.)"], acronymTooltip: 'Bridge / background', suggestions: [ { purpose: "Introduce the counterargument", stems: [
          { stem: "A common misconception is that placeholder_counterclaim. Many people misunderstand placeholder_topic and therefore believe ___.", example: pairWithThesis("A common misconception is that more money always equals more happiness. Many people misunderstand the data and therefore believe a billionaire is infinitely happier than a teacher.") }, 
          { stem: "One common stance is placeholder_counterclaim. Advocates of this argument point out that ___.", example: pairWithThesis("One common stance is that money can't buy happiness. Advocates of this argument point out that family time is more valuable than any expensive gift.") }, 
          { stem: "There are those who feel placeholder_counterclaim because ___.", example: pairWithThesis("There are those who feel money is the root of all evil because it causes people to be stereotyped or judged.") }, 
          { stem: "Some insist placeholder_counterclaim, based on reasons like ___.", example: pairWithThesis("Some insist money is not the key to life, based on reasons like the stress that comes with maintaining a high-paying job.") }
      ] } ] },
      { id: 'thesis', title: 'State Your Thesis', instruction: "Perfect. It's time for the most important sentence: your thesis statement. This is where you state your claim and your main reasons.", revisionQuestions: ["Does your thesis statement answer the essay prompt?", "Are your claim and your two (or three) reasons clearly stated?", "Did you put your reasons in the same order as you did in your body paragraphs?"], acronymLetter: 'C', acronymTooltip: 'Claim (thesis statement)', suggestions: [ 
        { purpose: "Transition (Agreement)", stems: [
            { stem: "Taking all evidence into consideration, placeholder_thesis~statement.", example: pairWithThesis("Taking all evidence into consideration, money can buy happiness because it provides the security needed for a better life and allows people to pay for meaningful experiences.") }, 
            { stem: "Thus, placeholder_thesis~statement.", example: pairWithThesis("Thus, money is a valuable tool for happiness since it removes the stress of poverty and pays for positive memories.") }, 
            { stem: "Hence, the evidence clearly demonstrates that placeholder_thesis~statement.", example: pairWithThesis("Hence, the evidence clearly demonstrates that wealth contributes to life satisfaction by improving healthcare and providing travel opportunities.") }, 
            { stem: "Consequently, the evidence strongly suggests placeholder_thesis~statement.", example: pairWithThesis("Consequently, the evidence strongly suggests that a stable income is necessary for a high quality of life.") }
        ] }, 
        { purpose: "Transition (Disagreement)", stems: [
            { stem: "In fact, however, placeholder_thesis~statement.", example: pairWithThesis("In fact, however, money cannot buy happiness because it often leads to less time with family and creates social stereotypes.") }, 
            { stem: "Nevertheless, the facts clearly show that placeholder_thesis~statement.", example: pairWithThesis("Nevertheless, the facts clearly show that true joy comes from quality time and personal character, not a high GDP.") }, 
            { stem: "Although it may not be a popular opinion, the facts are that placeholder_thesis~statement.", example: pairWithThesis("Although it may not be a popular opinion, the facts are that wealth often brings more concerns than it solves, especially for children.") }, 
            { stem: "Yet, the contrary is true: placeholder_thesis~statement.", example: pairWithThesis("Yet, the contrary is true: experiences and relationships are what matter, while money is simply a secondary detail.") }
        ] } 
      ] },
      ...checkingSequence
    ],
    revisionSteps: [
      { id: 'hook', title: 'Hook sentence', instruction: 'Revise your hook sentence.', revisionQuestions: ["Is your hook interesting? Would it grab YOUR attention?", "Does the hook transition smoothly into the next sentence?", "Is the hook short and snappy, with no extra words?"], acronymLetter: 'A', acronymTooltip: 'Attention getter' },
      { id: 'bridge_intro', title: 'The Bridge', instruction: `The bridge section connects your hook to your thesis statement. It often has 3 parts:\n\n• background info on the essay topic\n• sum up the debate people have been having\n• introduce the counterargument (the side you will argue against)\n\nThey don't have to go in that order.\n\nTo get ideas, click the part you will start with.`, acronymTooltip: 'Bridge' },
      { id: 'bridge_background', title: 'Background info', instruction: 'Revise your background information.', revisionQuestions: ["Is the background info relevant to your argument?", "Did you define key terms?"], acronymLetter: 'B', acronymTooltip: 'Background' },
      { id: 'bridge_debate', title: 'Sum up the debate', instruction: 'Revise how you sum up the debate.', revisionQuestions: ["Is it clear exactly what people are arguing about?", "Did you stay on topic?"], acronymLetter: 'B', acronymTooltip: 'Debate' },
      { id: 'bridge_counter', title: 'Introduce counterargument', instruction: 'Revise how you introduce the counterargument.', revisionQuestions: ["Did you present the other side's claim fairly?", "Did you use words to make it clear that this is the view you will DISAGREE with?"], acronymLetter: 'B', acronymTooltip: 'Counterargument' },
      { id: 'thesis', title: 'Main thesis', instruction: 'Revise your thesis statement.', revisionQuestions: ["Does your thesis statement answer the essay prompt?", "Are your claim and your reasons clearly stated?"], acronymLetter: 'C', acronymTooltip: 'Claim' }
    ]
  },
  body1: {
    title: 'Body Paragraph 1 (Reason 1)',
    initialQuestion: { prompt: "For this first body paragraph, do you want to focus only on your side, or do you want to include a relevant counterargument?", options: [ { key: 'focus', label: 'Just focus on my side (standard)' }, { key: 'counter', label: 'Mix in a counterargument (challenge)' } ] },
    steps: [
      { id: 'topic_sentence', title: 'Topic Sentence', instruction: 'Start with a topic sentence. This should state the main reason this paragraph will cover.', revisionQuestions: ["Did you use a transition word or phrase that makes sense for a first paragraph?", "Is your first reason stated clearly?", "Does the reason come from your thesis statement?", "Did you make sure you used different wording from your thesis (even if you reused a key word or two)?", "Is this sentence free of details, like quotes? (If not, split it up.)"], acronymLetter: 'T', acronymTooltip: 'Topic introduction', suggestions: [{ purpose: "Topic sentence examples", stems: [ 
        { stem: "One reason placeholder_topic is ((pick one: harmful / helpful / useful / useless / necessary / unnecessary)) is ____.", example: pairWithThesis("One reason money is helpful is that it provides the resources necessary for a higher quality of life.") },
        { stem: "In support of this claim, it is clear that placeholder_topic since placeholder_reason.", example: pairWithThesis("In support of this claim, it is clear that money is useful since it allows people to afford healthcare and safe housing.") },
        { stem: "First and foremost, placeholder_reason demonstrates that placeholder_claim.", example: pairWithThesis("First and foremost, lower stress over cost of living demonstrates that money can buy happiness.") },
      { stem: "Because of placeholder_reason, placeholder_claim.", example: pairWithThesis("Because of the affordability it provides for important resources, money can buy happiness.") },
        { stem: "The most significant reason for placeholder_topic is placeholder_reason.", example: pairWithThesis("The most significant reason for having money is the ability to pay for experiences that create lasting memories.") }
      ] }] },
      { id: 'evidence1', title: 'Introduce Evidence #1', instruction: 'Introduce your first piece of evidence to support your topic sentence. Use your own words to introduce the quote. Cite the quote\'s text and line number.', revisionQuestions: ["Did you use a transition so this sentence flows from the topic sentence?", "Is this evidence clearly related to the reason in the topic sentence?", "Is the quote integrated into your own sentence so that the whole thing flows smoothly?", "Is the quote as short as it can be without losing important details? (Use ... to replace any deleted words.)", "Are all the terms in the quote clear, now that it's out of context? (You can add clarifications in brackets. For example, 'He [the mayor] said...')", "Did you use an accurate citation in the right place?"], acronymLetter: 'I', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some quote introductions", stems: standardQuoteStems } ] },
      { id: 'analyze1', title: 'Analyze Evidence #1', instruction: "Analysis time! Different people see evidence in different ways. Show the reader WHY you think this evidence supports YOUR side. Do not just repeat the evidence; share your thought process.", revisionQuestions: ["So what? Did you explain why this matters?", "Did you connect this quote to your topic sentence to prove how it shows the reason and the claim?", "Is everything in the quote and your explanation clear and easy to understand?", "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?", "Something can be obvious to us but not to others. Did you spell out everything the reader needs, like why something is good or bad?"], stepType: 'analysis', acronymLetter: 'D', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
      { id: 'evidence2', title: 'Introduce Evidence #2', instruction: 'Introduce your second piece of evidence.', revisionQuestions: ["Is this evidence different enough from the first, but still related to the reason?", "Did you use a transition so this sentence flows from the last sentence and is clearly an additional detail?", "Is the quote integrated into your own sentence so that the whole thing flows smoothly?", "Is the quote as short as it can be without losing important details? (Use ... to replace any deleted words.)", "Are all the terms in the quote clear, now that it's out of context? (You can add clarifications in brackets. For example, 'He [the mayor] said...')", "Did you use an accurate citation in the right place?"], acronymLetter: '', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some more quote introductions", stems: subsequentEvidenceQuoteStems } ] },
      { id: 'analyze2', title: 'Analyze Evidence #2', instruction: 'Analyze this second piece of evidence. Different people see evidence in different ways. Show the reader WHY you think this evidence supports YOUR side. Do not just repeat the evidence; share your thought process.', stepType: 'analysis', revisionQuestions: ["Did you draw a clear conclusion?", "Did you explain the importance of this detail?", "Did you keep your analysis related to the reason in your topic sentence?", "Did you avoid repeating yourself too heavily from your other analysis?", "Is everything in the quote and your explanation clear and easy to understand?", "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?", "Something can be obvious to us but not to others. Did you spell out everything the reader needs, like why something is good or bad?"], acronymLetter: '', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
      { id: 'check_more_evidence_standard', title: 'More Evidence?', instruction: 'Do you want to add more evidence?', isCheckMoreEvidenceStep: true, moreEvidenceType: 'standard' },
      { id: 'conclusion_sentence', title: 'Concluding Sentence', instruction: 'Start with a transition, then restate your topic sentence in new words.', revisionQuestions: ["Did you use different wording than the topic sentence?", "Is there a strong connection back to the main point?", "Does it flow well from the sentence before it? (If not, add another sentence to get from one to the other.)", "Is there an appropriate ending transition word or phrase at the start with a comma after it?"], stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End', suggestions: conclusionSentenceSuggestions },
      ...checkingSequence
    ],
    revisionSteps: [
      { id: 'topic_sentence', title: 'Topic Sentence', instruction: 'Revise your topic sentence.', revisionQuestions: ["Did you use a transition word or phrase that makes sense for a first paragraph?", "Is your first reason stated clearly?", "Does the reason come from your thesis statement?", "Did you make sure you used different wording from your thesis (even if you reused a key word or two)?", "Is this sentence free of details, like quotes? (If not, split it up.)"], acronymLetter: 'T', acronymTooltip: 'Topic introduction', suggestions: [{ purpose: "Topic sentence examples", stems: [ { stem: "One reason placeholder_topic is ((pick one: harmful / helpful / useful / useless / necessary / unnecessary)) is ____.", example: pairWithThesis("One reason money is helpful is that it provides the resources necessary for a higher quality of life.") } ] }] },
      { id: 'evidence1', title: 'Introduce Evidence #1', instruction: 'Revise your first piece of evidence.', revisionQuestions: ["Did you use a transition so this sentence flows from the topic sentence?", "Is this evidence clearly related to the reason in the topic sentence?", "Is the quote integrated into your own sentence so that the whole thing flows smoothly?", "Is the quote as short as it can be without losing important details? (Use ... to replace any deleted words.)", "Are all the terms in the quote clear, now that it's out of context? (You can add clarifications in brackets. For example, 'He [the mayor] said...')", "Did you use an accurate citation in the right place?"], acronymLetter: 'I', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some quote introductions", stems: standardQuoteStems } ] },
      { id: 'analyze1', title: 'Analyze Evidence #1', instruction: 'Revise your analysis.', revisionQuestions: ["So what? Did you explain why this matters?", "Did you connect this quote to your topic sentence to prove how it shows the reason and the claim?", "Is everything in the quote and your explanation clear and easy to understand?", "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?", "Something can be obvious to us but not to others. Did you spell out everything the reader needs, like why something is good or bad?"], stepType: 'analysis', acronymLetter: 'D', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
      { id: 'evidence2', title: 'Introduce Evidence #2', instruction: 'Revise your second piece of evidence.', revisionQuestions: ["Is this evidence different enough from the first, but still related to the reason?", "Did you use a transition so this sentence flows from the last sentence and is clearly an additional detail?", "Is the quote integrated into your own sentence so that the whole thing flows smoothly?", "Is the quote as short as it can be without losing important details? (Use ... to replace any deleted words.)", "Are all the terms in the quote clear, now that it's out of context? (You can add clarifications in brackets. For example, 'He [the mayor] said...')", "Did you use an accurate citation in the right place?"], acronymLetter: '', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some more quote introductions", stems: subsequentEvidenceQuoteStems } ] },
      { id: 'analyze2', title: 'Analyze Evidence #2', instruction: 'Revise your second analysis.', stepType: 'analysis', revisionQuestions: ["Did you draw a clear conclusion?", "Did you explain the importance of this detail?", "Did you keep your analysis related to the reason in your topic sentence?", "Did you avoid repeating yourself too heavily from your other analysis?", "Is everything in the quote and your explanation clear and easy to understand?"], acronymLetter: '', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
      { id: 'evidence3', title: 'Introduce Evidence #3', instruction: 'Revise your third piece of evidence.', revisionQuestions: ["Is this evidence strong?", "Did you use a transition?", "Is your citation correct?"], acronymLetter: '', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some more quote introductions", stems: subsequentEvidenceQuoteStems } ] },
      { id: 'analyze3', title: 'Analyze Evidence #3', instruction: 'Revise your third analysis.', stepType: 'analysis', revisionQuestions: ["Did you draw a clear conclusion?", "Did you explain the importance of this detail?"], acronymLetter: '', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
      { id: 'evidence_counter_mixed', title: 'Related Counterargument', instruction: 'Revise your counterargument.', revisionQuestions: ["Did you present the other side fairly?", "Is it clear you disagree?"], acronymLetter: 'I', acronymTooltip: 'Counterargument', suggestions: [{ purpose: "Counter-evidence introductions", stems: counterQuoteStems }] },
      { id: 'rebuttal_mixed', title: 'Rebuttal', instruction: 'Revise your rebuttal.', stepType: 'rebuttal', revisionQuestions: rebuttalRevisionQuestions, acronymLetter: 'D', acronymTooltip: 'Rebuttal', suggestions: rebuttalSuggestions },
      { id: 'conclusion_sentence', title: 'Concluding Sentence', instruction: 'Revise your concluding sentence.', revisionQuestions: ["Did you use different wording than the topic sentence?", "Is there a strong connection back to the main point?"], stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End', suggestions: conclusionSentenceSuggestions }
    ]
  },
  body2: {
    title: 'Body Paragraph 2 (Reason 2)',
    initialQuestion: { prompt: "For your second body paragraph, will you focus on your side or bring in a counterargument?", options: [ { key: 'focus', label: 'Just focus on my side (standard)' }, { key: 'counter', label: 'Mix in a counterargument (challenge)' } ] },
    steps: [
       { id: 'topic_sentence', title: 'Topic Sentence', instruction: 'Start with a topic sentence for your second reason.', revisionQuestions: ["Did you introduce your second reason clearly?", "Did you use a transition word or phrase that goes with a second paragraph, like 'Moreover,' 'Also,' 'In addition,' or 'A second reason'?", "Did you say the reason in a new way than you did in your thesis statement? (Exact repetition gets boring, but reusing key words is fine.)", "Did you keep it short and general, without details or quotes? (If not, split the sentence so that the topic sentence comes first, then a new sentence with details.)"], acronymLetter: 'T', acronymTooltip: 'Topic introduction', suggestions: [{ purpose: "Topic sentence examples", stems: [ 
        { stem: "A second reason placeholder_topic is ((pick one: harmful / helpful / useful / useless / necessary / unnecessary)) is ____.", example: pairWithThesis("A second reason money is useful is that it can increase a whole country's life satisfaction as the GDP rises.") },
         { stem: "Beyond that, placeholder_reason demonstrates that placeholder_claim.", example: pairWithThesis("Beyond that, higher happiness in high-wealth countries demonstrates that money can buy happiness.") },
      { stem: "The idea that placeholder_claim also holds true due to placeholder_reason.", example: pairWithThesis("The idea that money can buy happiness also holds true due to the statistics about how happy wealthy countries are.") },
        { stem: "Furthermore, placeholder_topic proves to be ((pick one: the right choice / the wrong choice)) in that ____.", example: pairWithThesis("Furthermore, money proves to be the right choice in that it reduces the stress caused by not being able to afford basic needs.") },
        { stem: "Another point to consider in support of placeholder_topic is placeholder_reason because ____.", example: pairWithThesis("Another point to consider in support of wealth is the freedom it gives people to choose their own path in life.") }
       ] }] },
      { id: 'evidence1', title: 'Introduce Evidence #1', instruction: 'Introduce your first piece of evidence.', revisionQuestions: ["Is the quote accurate?", "Did you use a transition so this sentence flows from the topic sentence?", "Is this evidence clearly related to the reason in the topic sentence?", "Is the quote integrated into your own sentence so that the whole thing flows smoothly?", "Is the quote as short as it can be without losing important details? (Use ... to replace any deleted words.)", "Are all the terms in the quote clear, now that it's out of context? (You can add clarifications in brackets. For example, 'He [the mayor] said...')", "Did you use an accurate citation in the right place?"], acronymLetter: 'I', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some quote introductions", stems: standardQuoteStems } ] },
      { id: 'analyze1', title: 'Analyze Evidence #1', instruction: 'Analyze it. Different people see evidence in different ways. Show the reader WHY you think this evidence supports YOUR side. Do not just repeat the evidence; share your thought process.', stepType: 'analysis', revisionQuestions: ["So what? Did you explain why this matters?", "Did you connect this quote to your topic sentence to prove how it shows the reason and the claim?", "Is everything in the quote and your explanation clear and easy to understand?", "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?", "Something can be obvious to us but not to others. Did you spell out everything the reader needs, like why something is good or bad?"], acronymLetter: 'D', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
      { id: 'evidence2', title: 'Introduce Evidence #2', instruction: 'Introduce your second piece of evidence.', revisionQuestions: ["Is this evidence strong?", "Is this evidence different enough from the first, but still related to the reason?", "Did you use a transition so this sentence flows from the last sentence and is clearly an additional detail?", "Is the quote integrated into your own sentence so that the whole thing flows smoothly?", "Is the quote as short as it can be without losing important details? (Use ... to replace any deleted words.)", "Are all the terms in the quote clear, now that it's out of context? (You can add clarifications in brackets. For example, 'He [the mayor] said...')", "Did you use an accurate citation in the right place?"], acronymLetter: '', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some more quote introductions", stems: subsequentEvidenceQuoteStems } ] },
      { id: 'analyze2', title: 'Analyze Evidence #2', instruction: 'Analyze this second piece of evidence.', stepType: 'analysis', revisionQuestions: ["So what? Why does this specific detail matter?", "Did you connect it to the main point?", "Did you explain the importance of this detail?", "Did you keep your analysis related to the reason in your topic sentence?", "Did you avoid repeating yourself too heavily from your other analysis?", "Is everything in the quote and your explanation clear and easy to understand?", "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?", "Something can be obvious to us but not to others. Did you spell out everything the reader needs, like why something is good or bad?"], acronymLetter: '', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
      { id: 'check_more_evidence_standard', title: 'More Evidence?', instruction: 'Do you want to add more evidence?', isCheckMoreEvidenceStep: true, moreEvidenceType: 'standard' },
      { id: 'conclusion_sentence', title: 'Concluding Sentence', instruction: 'Start with a transition, then restate your topic sentence in new words.', revisionQuestions: ["Did you restate your claim and reason in a new way?", "Did you use a conclusive transition word or phrase at the start, with a comma after it?", "Does the paragraph feel complete?", "Does the sentence reflect the details and analysis from this paragraph, without being too detailed?"], stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End', suggestions: conclusionSentenceSuggestions },
      ...checkingSequence
    ],
    revisionSteps: [
      { id: 'topic_sentence', title: 'Topic Sentence', instruction: 'Revise your topic sentence.', revisionQuestions: ["Did you introduce your second reason clearly?", "Did you use a transition word or phrase that goes with a second paragraph?", "Did you say the reason in a new way than you did in your thesis statement?"], acronymLetter: 'T', acronymTooltip: 'Topic introduction', suggestions: [{ purpose: "Topic sentence examples", stems: [ { stem: "A second reason placeholder_topic is ((pick one: harmful / helpful / useful / useless / necessary / unnecessary)) is ____.", example: pairWithThesis("A second reason money is useful is that it can increase a whole country's life satisfaction as the GDP rises.") } ] }] },
      { id: 'evidence1', title: 'Introduce Evidence #1', instruction: 'Revise your first piece of evidence.', revisionQuestions: ["Is the quote accurate?", "Did you use a transition?", "Is the quote integrated smoothly?", "Is your citation correct?"], acronymLetter: 'I', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some quote introductions", stems: standardQuoteStems } ] },
      { id: 'analyze1', title: 'Analyze Evidence #1', instruction: 'Revise your analysis.', stepType: 'analysis', revisionQuestions: ["So what? Did you explain why this matters?", "Did you connect this quote clearly to your topic sentence?"], acronymLetter: 'D', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
      { id: 'evidence2', title: 'Introduce Evidence #2', instruction: 'Revise your second piece of evidence.', revisionQuestions: ["Is this evidence strong?", "Is it different from the first?", "Is your citation correct?"], acronymLetter: '', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some more quote introductions", stems: subsequentEvidenceQuoteStems } ] },
      { id: 'analyze2', title: 'Analyze Evidence #2', instruction: 'Revise your second analysis.', stepType: 'analysis', revisionQuestions: ["So what? Why does this specific detail matter?", "Did you connect it to the main point?"], acronymLetter: '', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
      { id: 'evidence3', title: 'Introduce Evidence #3', instruction: 'Revise your third piece of evidence.', revisionQuestions: ["Is this evidence strong?", "Did you use a transition?", "Is your citation correct?"], acronymLetter: '', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some more quote introductions", stems: subsequentEvidenceQuoteStems } ] },
      { id: 'analyze3', title: 'Analyze Evidence #3', instruction: 'Revise your third analysis.', stepType: 'analysis', revisionQuestions: ["Did you draw a clear conclusion?", "Did you explain the importance of this detail?"], acronymLetter: '', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
      { id: 'evidence_counter_mixed', title: 'Related Counterargument', instruction: 'Revise your counterargument.', revisionQuestions: ["Did you present the other side fairly?", "Is it clear you disagree?"], acronymLetter: 'I', acronymTooltip: 'Counterargument', suggestions: [{ purpose: "Counter-evidence introductions", stems: counterQuoteStems }] },
      { id: 'rebuttal_mixed', title: 'Rebuttal', instruction: 'Revise your rebuttal.', stepType: 'rebuttal', revisionQuestions: rebuttalRevisionQuestions, acronymLetter: 'D', acronymTooltip: 'Rebuttal', suggestions: rebuttalSuggestions },
      { id: 'conclusion_sentence', title: 'Concluding Sentence', instruction: 'Revise your concluding sentence.', revisionQuestions: ["Did you restate your claim and reason in a new way?", "Does the paragraph feel complete?"], stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End', suggestions: conclusionSentenceSuggestions }
    ]
  },
  body3: {
    title: 'Body Paragraph 3 (Counterargument or Reason 3)',
    initialQuestion: { prompt: "Will you write a counterargument paragraph that brings up the other side and knock it down, or will you discuss a third reason?", options: [ { key: 'counter', label: 'Counterargument & rebuttal' }, { key: 'reason', label: 'A third reason' } ] },
    steps: [ { id: 'dynamic_step', title: 'Topic Sentence', instruction: '', isDynamic: true } ],
    revisionSteps: [
      { id: 'topic_sentence', title: 'Topic Sentence', instruction: 'Revise your topic sentence.', revisionQuestions: ["Is the topic sentence clear and strong?", "Does it introduce the main point of this paragraph?"], acronymLetter: 'T', acronymTooltip: 'Topic introduction' },
      { id: 'evidence1', title: 'Introduce Evidence #1', instruction: 'Revise your first piece of evidence.', revisionQuestions: ["Is the quote accurate?", "Did you use a transition?", "Is your citation correct?"], acronymLetter: 'I', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some quote introductions", stems: standardQuoteStems } ] },
      { id: 'analyze1', title: 'Analyze Evidence #1', instruction: 'Revise your analysis.', stepType: 'analysis', revisionQuestions: ["So what? Why does this specific evidence matter?", "Did you connect it back to the reason?"], acronymLetter: 'D', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
      { id: 'evidence2', title: 'Introduce Evidence #2', instruction: 'Revise your second piece of evidence.', revisionQuestions: ["Is this evidence strong?", "Is your citation correct?"], acronymLetter: '', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some more quote introductions", stems: subsequentEvidenceQuoteStems } ] },
      { id: 'analyze2', title: 'Analyze Evidence #2', instruction: 'Revise your second analysis.', stepType: 'analysis', revisionQuestions: ["So what? Why does this specific evidence matter?", "Did you connect it back to the reason?"], acronymLetter: '', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
      { id: 'evidence3', title: 'Introduce Evidence #3', instruction: 'Revise your third piece of evidence.', revisionQuestions: ["Is this evidence strong?", "Did you use a transition?", "Is your citation correct?"], acronymLetter: '', acronymTooltip: 'Important evidence', suggestions: [ { purpose: "Some more quote introductions", stems: subsequentEvidenceQuoteStems } ] },
      { id: 'analyze3', title: 'Analyze Evidence #3', instruction: 'Revise your third analysis.', stepType: 'analysis', revisionQuestions: ["Did you draw a clear conclusion?", "Did you explain the importance of this detail?"], acronymLetter: '', acronymTooltip: 'Detailed explanation', analysisStrategies: analysisStrategies },
      { id: 'evidence_counter_1', title: 'Introduce Counter-Evidence #1', instruction: 'Revise your first counter-evidence.', revisionQuestions: ["Did you make it clear that this is the other side's view?", "Is your citation correct?"], acronymLetter: 'I', acronymTooltip: 'Counter-evidence', suggestions: [{ purpose: "Counter-evidence introductions", stems: counterQuoteStems }] },
      { id: 'rebuttal_1', title: 'Rebuttal #1', instruction: 'Revise your first rebuttal.', stepType: 'rebuttal', revisionQuestions: rebuttalRevisionQuestions, acronymLetter: 'D', acronymTooltip: 'Rebuttal', suggestions: rebuttalSuggestions },
      { id: 'evidence_counter_2', title: 'Introduce Counter-Evidence #2', instruction: 'Revise your second counter-evidence.', revisionQuestions: ["Did you make it clear that this is the other side's view?", "Is your citation correct?"], acronymLetter: '', acronymTooltip: 'Counter-evidence', suggestions: [{ purpose: "Counter-evidence introductions", stems: subsequentCounterEvidenceQuoteStems }] },
      { id: 'rebuttal_2', title: 'Rebuttal #2', instruction: 'Revise your second rebuttal.', stepType: 'rebuttal', revisionQuestions: rebuttalRevisionQuestions, acronymLetter: '', acronymTooltip: 'Rebuttal', suggestions: rebuttalSuggestions },
      { id: 'conclusion_sentence', title: 'Concluding Sentence', instruction: 'Revise your concluding sentence.', revisionQuestions: ["Did you avoid using the exact same words as your topic sentence?", "Does this give a sense of wrapping things up?"], stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End', suggestions: conclusionSentenceSuggestions },
      { id: 'conclusion_sentence_counter', title: 'Concluding Sentence', instruction: 'Revise your concluding sentence.', revisionQuestions: ["Does this end on a strong note for YOUR side?", "Is the connection back to your thesis clear?"], stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End', suggestions: counterConclusionSuggestions }
    ]
  },
  conclusion: {
    title: 'Conclusion Paragraph',
    steps: [
      { id: 'restate_claim', title: 'Restate Your Claim', stepType: 'conclusion', instruction: "Let's start your conclusion. First, pick a transition to wrap things up, then restate your thesis in a new way.", revisionQuestions: ["Did you avoid using the exact same wording as your thesis?", "Is your claim still strong and clear?", "Did you use a strong conclusive transition word or phrase at the start, with a comma after it?", "Does the sentence reflect new insights from the body paragraphs without getting too detailed?"], acronymLetter: 'X', acronymTooltip: 'EXplain the thesis again', suggestions: conclusionSentenceSuggestions },
      { id: 'restate_points', title: 'Restate Main Points', stepType: 'conclusion', instruction: "Next, briefly summarize the main reasons from your body paragraphs. Just 1-3 sentences is enough.", revisionQuestions: ["Did you cover all your main reasons and the main rebuttals you made of counterarguments?", "Is it a brief summary, not a whole new paragraph?", "Did you use new wording instead of repeating yourself?"], acronymLetter: 'Y', acronymTooltip: 'Why is your claim true and important?', suggestions: restateMainPointsSuggestions },
      { id: 'end_with_bang', title: 'End with a Bang!', stepType: 'conclusion', instruction: "Finally, end with a bang! Zing your reader with a lasting thought that makes them keep thinking about your essay.", revisionQuestions: ["Does your ending leave the reader with a clear final thought?", "Did you avoid just repeating the thesis again?", "Does it feel like a firm conclusion?"], acronymLetter: 'Z', acronymTooltip: 'Zing them with a lasting thought', suggestions: endWithBangSuggestions },
      ...checkingSequence
    ],
  },
};

export const flowCheckQuestions = [
  { 
    question: "Adds more, similar info to what came before it", 
    onlyBody: true, 
    stems: [
      { stem: "Additionally,", example: pairWithContext("Money allows people to afford better education.", "**Additionally,** it provides the security needed to focus on long-term goals.") },
      { stem: "Furthermore,", example: pairWithContext("Spending on experiences creates lasting memories.", "**Furthermore,** these memories often grow more valuable over time.") },
      { stem: "Moreover,", example: pairWithContext("A higher income reduces daily stress levels.", "**Moreover,** it allows families to spend more quality time together.") }
    ]
  },
  { 
    question: "Shows a different idea or point of view from what came before it", 
    stems: [
      { stem: "However,", example: pairWithContext("Some people believe wealth leads to greed.", "**However,** research shows that having enough money actually increases life satisfaction.") },
      { stem: "On the other hand,", example: pairWithContext("Basic needs are essential for survival.", "**On the other hand,** financial resources are what allow us to thrive.") },
      { stem: "Conversely,", example: pairWithContext("Poverty is a major source of anxiety.", "**Conversely,** financial stability provides a sense of peace.") }
    ]
  },
  { 
    question: "Shows a result or effect that was caused by something you mentioned in the last sentence", 
    stems: [
      { stem: "Consequently,", example: pairWithContext("Wealth provides access to better healthcare.", "**Consequently,** people with more money tend to live longer and healthier lives.") },
      { stem: "Therefore,", example: pairWithContext("Many experiences require financial investment.", "**Therefore,** a stable income is vital for enjoying a rich life.") },
      { stem: "Thus,", example: pairWithContext("Education costs are rising every year.", "**Thus,** families must prioritize saving to ensure their children's future.") }
    ]
  },
  { 
    question: "Gives an example of what you mentioned in the last sentence", 
    stems: [
      { stem: "For example,", example: pairWithContext("Money can buy many things that lead to happiness.", "**For example,** it can pay for a family vacation that strengthens bonds.") },
      { stem: "For instance,", example: pairWithContext("Money can be used to solve many physical problems.", "**For instance,** it can pay for a reliable car or a safe home.") },
      { stem: "Specifically,", example: pairWithContext("Experiences are often better than items.", "**Specifically,** taking a family vacation creates memories that last forever.") }
    ]
  },
  { 
    question: "Helps the reader understand what came before it", 
    stems: [
      { stem: "In other words,", example: pairWithContext("Financial status is not everything.", "**In other words,** one can have a large bank account but still feel empty if they lack relationships.") },
      { stem: "That is,", example: pairWithContext("Money provides the foundation for happiness.", "**That is,** it removes the obstacles that often cause people to feel miserable.") },
      { stem: "Simply put,", example: pairWithContext("Money is a valuable tool.", "**Simply put,** it makes it easier to achieve the things that lead to a good life.") }
    ]
  },
  { 
    question: "Shows a step in a set of things that happened in order", 
    stems: [
      { stem: "First,", example: pairWithContext("There are many ways to build wealth.", "**First,** you should build a savings account for emergencies.") },
      { stem: "Next,", example: "Stable income provides health security. Next, it allows people to seek out meaningful social experiences." },
      { stem: "Finally,", example: "Money solves the problem of basic needs. Finally, it gives people the peace of mind to focus on their happiness." }
    ]
  }
];

export const placeholderGlossary: Record<string, string> = {
    "topic": "Replace with the general subject of the essay (e.g., 'school uniforms' or 'climate change').",
    "claim": "Replace with your opinion that you are trying to prove (e.g., 'schools should require uniforms' or 'AI cannot solve climate change').",
    "counterclaim": "Replace with the other side's opinion (e.g., if your side is 'schools should require uniforms,' the counterclaim is 'schools should not require uniforms.')",
    "thesis statement": "Replace with a sentence or two that states your side and the reasons you'll focus on.",
    "reason": "Replace with a reason your claim is true. A reason is a main point that is based on more than 1 piece of evidence.",
    "counterargument": "Replace with an argument that disagrees with your claim (what the other side says).",
    "flaw": "Replace with a mistake, weak spot, or problem that you noticed in the counterargument.",
    "other idea": "Replace with an idea from an earlier quote.",
  "positive OR negative": "Pick one. Write 'positive' if you are writing that something is a good thing or 'negative' if you are writing that it is not a good thing. You may also write 'mixed' if you feel something is partly good and partly bad.",
    "idea from quote": "Replace with an idea from the quote.",
    "other detail": "Replace with an idea, fact, or statement in an earlier quote.",
    "detail": "Replace with an idea, fact, or statement in the quote.",
    "similar idea": "Replace with a similar idea from this quote you just added.",
    "number": "Replace with a number.",
    "word": "Replace with a word from the quote.",
    "consequence or result": "Replace with something that happens BECAUSE of the quoted detail. What did/can it cause or lead to?",
    "why it matters": "Replace with an explanation of why this is a big deal.",
    "group of people": "Replace with a specific group of people (for example, children, veterans, the middle class).",
    "evidence type": "Replace with the type of evidence:\n\n[grid][item]• studies[/item][item]• statistics[/item][item]• history[/item][item]• public opinion[/item][item]• polls[/item][item]• photographs[/item][item]• expert testimony[/item][item]• anecdote[/item][item]• prediction[/item][item]• hypothetical situation[/item][/grid]",
    "restate the question": "Replace with the essay question you were given. If you want, change words to make it interesting or make it fit the sentence.", 
    "did something": "Replace with an action related to your topic. Examples: became more fair, ended the cycle of ___, took ___ seriously, stopped ___ing, focused on ___ ",
    "big important idea": "Replace with a big idea that matters to most people, like the environment, education, health, justice, safety, the future, the economy, social relationships, freedom, equality, etc.",
    "suggested action": "Replace with something you believe should be done. (For example, start something, end something, change something, say yes or no to something, focus on something.)",
    "emotion being caused": "Pick one: worrying, upsetting, frustrating, inspiring, comforting, scary, annoying, convincing, unconvincing, etc.",
    "emotion": "Pick one: happy, sad, angry, worried, uncomfortable, confident, convinced, doubtful, etc.",
    "restate key point from quote": "Replace this with the main idea of the quote you just used, but in your own words.",
    "name strength of research": "Pick one of these strengths for this evidence:[list][li]researchers try to control variables to be sure what thing causes the result[/li][li]a study can be double-checked by doing it again (reproducing it)[/li][li]researchers share their data publicly[/li][li]research predicts how things are in general or average, not just how one example is[/li][li]it is not opinion-based[/li][li]studies may be 'peer reviewed,' meaning other scientists gave feedback and approved it[/li][/list]",
    "weakness of scientific research": "Pick one of these weaknesses for this evidence:[list][li]the researchers might be biased if they are paid by a group that wants a certain result[/li][li]the study only looked at a small group of people, which might not represent everyone[/li][li]the environment of the study (like a lab) is not like the real world[/li][li]one study is not enough to prove that this happens every time[/li][/list]",
    "name strength of statistics": "Pick one of these strengths for this evidence:[list][li]they summarize large amounts of data into simple numbers[/li][li]they help us see trends or patterns over time[/li][li]they make it easy to compare different groups of people or situations[/li][li]they can prove how common or rare something actually is[/li][/list]",
    "weakness of statistic": "Pick one of these weaknesses for this evidence:[list][li]the numbers can be 'cherry-picked' to only show the part of the story that supports their side[/li][li]statistics don't tell us about the real human stories and feelings behind the numbers[/li][li]they can be misleading if the author doesn't explain exactly what was measured[/li][li]just because two things happen at the same time (correlation) doesn't mean one caused the other[/li][/list]",
    "name strength of facts": "Pick one of these strengths for this evidence:[list][li]they are definitely true and cannot be argued with[/li][li]they provide a solid foundation for an argument[/li][li]they are not based on anyone's bias or feelings[/li][li]anyone can check the records to confirm they are true[/li][/list]",
    "weakness of fact": "Pick one of these weaknesses for this evidence:[list][li]this fact might be out of date and no longer true for the world today[/li][li]it might be missing context that would change what the fact actually means[/li][li]it is only one small piece of a much larger and more complicated situation[/li][li]the fact might be true but not actually relevant to the main argument[/li][/list]",
    "name strength of experts": "Pick one of these strengths for this evidence:[list][li]the person has spent years studying this exact topic[/li][li]an expert has likely seen many different examples of this situation[/li][li]an expert knows about the latest research and developments in the field[/li][li]experts are considered highly trustworthy by other professionals[/li][/list]",
    "weakness of expert opinion": "Pick one of these weaknesses for this evidence:[list][li]even experts can have personal biases or be paid to say certain things[/li][li]an expert in one general area might not have enough specific knowledge about this exact case[/li][li]experts often disagree with each other, so one person's view might not be the whole truth[/li][li]their experience might be with a different group of people or from a different time period[/li][/list]",
    "name strength of history": "Pick one of these strengths for this evidence:[list][li]history shows us what has actually happened, not just what might happen[/li][li]history can help us learn from previous mistakes or successes[/li][li]history provides a long-term view of how things change over time[/li][li]history gives us useful context to understand similar issues today[/li][li]history uses documented evidence from that time period[/li][/list]",
    "weakness of historical record": "Pick one of these weaknesses for this evidence:[list][li]what happened in the past might not happen again today because our society has changed[/li][li]history is often written from only one perspective and might miss other important viewpoints[/li][li]historical records can be incomplete or missing details that would change the story[/li][li]comparing the past to the present can be misleading if the situations are too different[/li][/list]",
    "name strength of anecdote": "Pick one of these strengths for this evidence:[list][li]it shows the real human impact of an issue on one person or family[/li][li]it is emotionally powerful and easy for readers to relate to[/li][li]it can provide a detailed, 'inside' look at a situation[/li][li]it helps put a human face on numbers or facts[/li][/list]",
    "weakness of anecdotal evidence": "Pick one of these weaknesses for this evidence:[list][li]one person's experience does not prove that it is true for everyone else[/li][li]a person's memory of an event can be unreliable or missing important details[/li][li]it is just a story and is not backed up by controlled research or broad data[/li][li]it might be an 'outlier,' meaning it is a very rare case that almost never happens[/li][/list]",
    "name strength of opinion": "Pick one of these strengths for this evidence:[list][li]it shows what the majority of people in a community actually want or believe[/li][li]it is vital for making fair decisions in a democracy[/li][li]it reflects the current 'vibe' or mood of society on an issue[/li][li]it helps leaders understand how people will react to a new policy[/li][/list]",
    "weakness of public opinion": "Pick one of these weaknesses for this evidence:[list][li]just because a majority of people believe something doesn't mean it is right or true[/li][li]people's opinions can change very quickly and might be based on temporary feelings[/li][li]a poll might only ask a certain group of people, making the results unbalanced[/li][li]popularity is not the same as logic or facts[/li][/list]",
    "name strength of photos": "Pick one of these strengths for this evidence:[list][li]it provides visual 'proof' that is hard to deny[/li][li]it captures a specific moment in time exactly as it was[/li][li]it can reveal details that might be missed in a written description[/li][li]it may show details of everyday life that would not appear in official documents[/li][/list]",
    "weakness of photographic evidence": "Pick one of these weaknesses for this evidence:[list][li]a photo only shows one small moment and can easily be taken out of context[/li][li]photos can be edited, filtered, or staged to make a situation look different than it was[/li][li]what you see in a photo might have a simple explanation that is not obvious just by looking[/li][li]they are often used to manipulate people's emotions instead of using logical reasoning[/li][/list]",
    "name strength of predictions": "Pick one of these strengths for this evidence:[list][li]they help us plan for what is likely to happen next[/li][li]they are based on current trends and logical patterns[/li][li]they allow us to try to prevent problems before they occur[/li][li]they show that the speaker or author is thinking about the long-term impact[/li][/list]",
    "weakness of prediction": "Pick one of these weaknesses for this evidence:[list][li]no one can truly see the future, and many predictions end up being completely wrong[/li][li]they are often based on assumptions that might not turn out to be true in the end[/li][li]they might ignore new events or technologies that will completely change the outcome[/li][li]they can be used as a 'scare tactic' to make people afraid of something that might never happen[/li][/list]",
    "name strength of hypothetical": "Pick one of these strengths for this evidence:[list][li]they help us think through 'what if' scenarios to test our ideas[/li][li]they can make complex arguments easier to understand by using a simple story[/li][li]they show us the logical consequences of our beliefs, helping us realize that we may need to think differently[/li][li]they allow us to explore ideas that might be hard to find real examples for yet[/li][/list]",
    "weakness of hypothetical situation": "Pick one of these weaknesses for this evidence:[list][li]it is a made-up situation that has not actually happened in real life[/li][li]it simplifies the world too much and ignores the messy details of reality[/li][li]it might be an 'extreme' example that would almost never actually happen[/li][li]just because someone can imagine a scenario doesn't mean it's a logical point to follow[/li][/list]",
  "pick a FANBOYS word": "Connect two ideas in your sentence with a FANBOYS word. FANBOYS words are: for (F), and (A), nor (N), but (B), or (O), yet (Y), so (S)...or FANBOYS, for short. Pick the right one based on what you want to say next.",
  "creative comparison": "Name something that is not literally the same as the other idea/detail in your sentence, but that helps your reader understand something important about it because they are similar in some way.",
    "someone": "Replace with the author of a text or the speaker of the quote you chose.",
    "thesis": "Replace with a sentence or two that states your side and the reasons you'll focus on."
};

export const glossary: Record<string, string> = {
    "evidence": "facts, quotes, or details from a text that support your reason",
  "significant": "important, big, or full of meaning",
  "John Rampton": "the writer of Source 3 in the example argument",
  "Paulette Perhach": "the writer of Source 1 in the example argument",
  "Grant Donnelly": "a researcher who gets quoted in Source 1 in the example argument",
  "Robert Kenny": "a scientist who studies human growth and development over their lifetime, who gets quoted in Source 2 in the example argument",
  "evidenced": "proven,  shown, backed up",
  "justification": "good reasons",
    "analysis": "your explanation of how the evidence supports your reason",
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
  "asserts": "clearly, firmly states; argues",
    "stance": "attitude; opinion; standpoint",
    "thus": "as a result or consequence of that; therefore",
    "acronym": "a shortened version of a phrase that uses the first letter of each word, like NYC (New York City), DOE (Department of Education), etc.",
    "accuracy": "truth; correctness",
    "sprung up": "appeared or developed suddenly",
    "advocates": "publicly recommends or supports",
    "plausible": "likely or probably true, but not definitely true",
    "relevant": "appropriate or connected to the topic",
    "compelling": "convincing or powerful",
    "instance": "example, or a time something happened",
    "case in point": "a strong example",
    "tantamount to": "almost the same as",
    "convey": "communicate or make an idea known",
    "evident": "plain or obvious; clearly seen or understood",
    "apparent": "clear, easy to see",
    "signifies": "means",
     "evidently": "clearly, obviously",
     "implicitly": "suggested but not directly stated",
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
    "citation": "statement of where evidence came from. Check these examples: The author of Source 2 declares, 'Quote' (line 50). For example, 'Quote' (Source 2, line 50).",
    "rests on": "is based on",
    "expert testimony": "Information from a professional with special knowledge, like a doctor explaining an illness or a lawyer explaining a law.",
    "anecdote": "A personal story or example that might only be true for one person or a small group.",
    "hypothetical situation": "An imagined situation used to show what might happen in the future or in a different world.",
    "in the final analysis": "in the end, after thinking through everything",
    "ultimately": "finally, in the end",
    "valid": "true",
    "swayed": "convinced",
    "confirmation": "proof that something is true",
    "inextricably": "connected so tightly that the connection can't be broken",
    "anecdotal": "based on one person or a few people's experiences, and possibly not true for all people",
    "credible": "trustworthy, believable",
    "in contrast to": "different from, not like",
    "ellipsis": "the official name for what we often call 'dot, dot, dot': ...",
    "valuable": "helpful, important",
    "clarify": "define or explain something about the evidence",
    "context": "background information",
    "process": "the steps or parts of doing something",
    "analogy": "something that compares one thing to another",
    "connect": "tie the evidence to something else, like other evidence, your reason, or your claim",
    "comment": "share your opinion or feelings about the evidence",
    "strengths": "good parts of something",
    "weaknesses": "mistakes, weak spots, or problems in an argument"
};

// ─── Easy Mode Step Arrays ────────────────────────────────────────────────────

const easyAnalysisSuggestions1 = [
    { purpose: "Sentence 1 — explain why this matters:", stems: [
        { stem: "This is important because ___.", example: pairWithQuote("This is important because it shows that even moderate wealth dramatically improves everyday life.") },
        { stem: "This shows that ___.", example: pairWithQuote("This shows that financial stability reduces the daily stress that makes people unhappy.") },
        { stem: "This supports the claim that placeholder_claim because ___.", example: pairWithQuote("This supports the claim that money leads to a better life because it shows that financial security directly improves daily wellbeing.") },
        { stem: "In other words, this demonstrates that ___.", example: pairWithQuote2("In other words, this demonstrates that the real value of money is measured not in what you own, but in what you experience.") }
    ]},
    { purpose: "Sentence 2 — go deeper:", stems: [
        { stem: "Without this, ___.", example: pairWithQuote("Without this financial security, many families face constant stress that prevents them from enjoying life.") },
        { stem: "This is especially significant because ___.", example: pairWithQuote("This is especially significant because it applies to people at every income level, not just the very poor.") },
        { stem: "As a result, ___.", example: pairWithQuote("As a result, people who can cover their basic needs report much higher levels of daily happiness.") },
        { stem: "What this really means is ___.", example: pairWithQuote2("What this really means is that money is not just about buying things — it is about removing the barriers that stand in the way of a better life.") }
    ]}
];

const easyAnalysisSuggestions2 = [
    { purpose: "Sentence 1 — explain why this matters:", stems: [
        { stem: "This is important because ___.", example: pairWithQuote("This is important because it shows that money can directly shape a person's day-to-day happiness.") },
        { stem: "This shows that ___.", example: pairWithQuote("This shows that the way we spend money matters just as much as how much we have.") },
        { stem: "This supports the claim that placeholder_claim because ___.", example: pairWithQuote2("This supports the claim that money can buy happiness because it shows that spending on experiences leads to real, lasting joy.") },
        { stem: "In other words, ___.", example: pairWithQuote2("In other words, the value of money comes not from having it, but from using it to create meaningful moments.") }
    ]},
    { purpose: "Sentence 2 — draw a conclusion:", stems: [
        { stem: "Therefore, it is clear that ___.", example: pairWithQuote("Therefore, it is clear that money is a tool, not the final goal.") },
        { stem: "Because of this, we can conclude that ___.", example: pairWithQuote2("Because of this, we can conclude that we should prioritize experiences over material goods when deciding how to spend our money.") },
        { stem: "This proves that ___.", example: pairWithQuote("This proves that spending wisely on the right things can lead to lasting happiness.") },
        { stem: "This confirms that ___.", example: pairWithQuote("This confirms that money, when spent on experiences, truly can buy happiness.") }
    ]}
];

// Two-sentence starters: first 4 are for examining the evidence (sentence 1),
// last 4 are for rebutting it (sentence 2). Kept as one group so the rebuttal
// suggestion-picker logic (which requires suggestions.length === 1) works correctly.
const easyRebuttalSuggestions = [{ purpose: "Sentence starters", stems: [
    { stem: "A closer look at this claim reveals that ___.", example: pairWithCounter("A closer look at this claim reveals that the evidence applies only to extreme situations, not to typical households.") },
    { stem: "Notice, however, that ___.", example: pairWithCounter("Notice, however, that this source does not account for the many ways financial security actually reduces stress on families.") },
    { stem: "This argument overlooks the fact that ___.", example: pairWithCounter("This argument overlooks the fact that having more money gives parents the option to work less and spend more time with their children.") },
    { stem: "What this evidence does not address is ___.", example: pairWithCounter("What this evidence does not address is how wealth can actually create more family time, not less.") },
    { stem: "That is plainly incorrect; the truth is that ___.", example: pairWithCounter("That is plainly incorrect; the truth is that having money actually gives parents the choice to work less and spend more quality time with their children.") },
    { stem: "While this position is popular, it is not supported by facts such as ___.", example: pairWithCounter("While this position is popular, it is not supported by facts such as the rise in life satisfaction seen in Source 1.") },
    { stem: "Despite its accuracy, this cannot compete with the reality that ___.", example: pairWithCounter("Despite its accuracy, the $75,000 limit cannot compete with the reality that a higher GDP leads to better hospitals and schools.") },
    { stem: "That may be true, but it is a minor point compared with ___.", example: pairWithCounter("That may be true, but the fear of being stereotyped is a minor point compared with the security of knowing a family's needs are met.") }
]}];

export const easyModeIntroSteps: Step[] = [
    { id: 'hook', title: 'Hook Your Reader', instruction: "Start with a hook that grabs your reader's attention.", acronymLetter: 'A', acronymTooltip: 'Attention getter (hook)', suggestions: [{ purpose: "Start with a question", stems: [
        { stem: "Have you ever considered ___?", example: pairWithThesis("Have you ever considered if a high salary is really the key to a joyful life?") },
        { stem: "What if the world placeholder_did~something?", example: pairWithThesis("What if the world cared about memories more than money?") },
        { stem: "Picture this: ___.", example: pairWithThesis("Picture this: a family sitting together, laughing, without worrying about a single bill.") }
    ]}] },
    { id: 'bridge', title: 'The Bridge', instruction: "Write 2–3 sentences to connect your hook to your thesis. Try to include:\n\n1. Background info — What does the reader need to know about your topic?\n2. Sum up the debate — What are people arguing about?\n3. Introduce the counterargument — What does the other side think?", acronymLetter: 'B', acronymTooltip: 'Bridge / background', suggestions: [
        { purpose: "1. Background info", stems: [
            { stem: "The definition of placeholder_topic is ___.", example: pairWithThesis("The definition of money in this debate is wealth used to buy goods, services, and experiences.") },
            { stem: "Over time, ___.", note: "State how something has changed or stayed the same.", example: pairWithThesis("Over time, researchers have found that while money helps at first, it does not solve every problem.") }
        ]},
        { purpose: "2. Sum up the debate", stems: [
            { stem: "In conversations about placeholder_topic, a noteworthy dispute is ___.", example: pairWithThesis("In conversations about wealth, a noteworthy dispute is whether a high income actually leads to a better life.") },
            { stem: "There has been an ongoing debate about whether placeholder_claim.", example: pairWithThesis("There has been an ongoing debate about whether money can truly buy happiness.") }
        ]},
        { purpose: "3. Introduce the counterargument", stems: [
            { stem: "One common stance is placeholder_counterclaim.", example: pairWithThesis("One common stance is that money cannot buy happiness.") },
            { stem: "There are those who feel placeholder_counterclaim because ___.", example: pairWithThesis("There are those who feel money is the root of all evil because it causes people to be stereotyped or judged.") }
        ]}
    ] },
    { id: 'thesis', title: 'State Your Thesis', instruction: "End your introduction with your thesis statement. State your claim and the reasons you will prove.", acronymLetter: 'C', acronymTooltip: 'Claim (thesis statement)', suggestions: [
        { purpose: "Agreement transition", stems: [
            { stem: "Taking all evidence into consideration, placeholder_thesis~statement.", example: pairWithThesis("Taking all evidence into consideration, money can buy happiness because it provides the security needed for a better life and allows people to pay for meaningful experiences.") },
            { stem: "Thus, placeholder_thesis~statement.", example: pairWithThesis("Thus, money is a valuable tool for happiness since it removes the stress of poverty and pays for positive memories.") }
        ]},
        { purpose: "Disagreement transition", stems: [
            { stem: "In fact, however, placeholder_thesis~statement.", example: pairWithThesis("In fact, however, money cannot buy happiness because it often leads to less time with family and creates social stereotypes.") },
            { stem: "Nevertheless, the facts clearly show that placeholder_thesis~statement.", example: pairWithThesis("Nevertheless, the facts clearly show that true joy comes from quality time and personal character, not a high GDP.") }
        ]}
    ] },
    ...checkingSequence
];

export const easyModeBody1Steps: Step[] = [
    { id: 'topic_sentence', title: 'Topic Sentence', instruction: 'Start with a topic sentence. State the first reason for your argument.', acronymLetter: 'T', acronymTooltip: 'Topic introduction', suggestions: [{ purpose: "Topic sentence examples", stems: [
        { stem: "One reason placeholder_topic is ((pick one: harmful / helpful / useless / useful / necessary / the right move / the wrong move)) is ____.", example: pairWithThesis("One reason money is helpful is that it provides the resources necessary for a higher quality of life.") },
        { stem: "First and foremost, placeholder_reason demonstrates that placeholder_claim.", example: pairWithThesis("First and foremost, lower stress over cost of living demonstrates that money can buy happiness.") }
    ]}] },
    { id: 'evidence1', title: 'Introduce Evidence #1', instruction: 'Introduce your first piece of evidence. Use your own words, include the quote, and cite the source.', acronymLetter: 'I', acronymTooltip: 'Important evidence', suggestions: [{ purpose: "Quote introduction", stems: [
        { stem: 'For instance, "______" (Source #, line #).', example: pairWithThesis('For instance, "income satiate fully at an annual income of 75000" (Source 1, line 11).') }
    ]}] },
    { id: 'analyze1', title: 'Analyze Evidence #1', instruction: 'Write 2 sentences. First, explain why this evidence matters and how it supports your reason. Then add a second thought to go deeper.', acronymLetter: 'D', acronymTooltip: 'Detailed explanation', suggestions: easyAnalysisSuggestions1 },
    { id: 'evidence2', title: 'Introduce Evidence #2', instruction: 'Introduce a second piece of evidence to strengthen your argument.', acronymLetter: 'I', acronymTooltip: 'Important evidence', suggestions: [{ purpose: "Quote introduction", stems: [
        { stem: 'In addition, Source # states that "______" (line #).', example: pairWithThesis('In addition, Source 3 states that "spending money on experiences will give you many moments of happiness" (line 15).') }
    ]}] },
    { id: 'analyze2', title: 'Analyze Evidence #2', instruction: 'Write 2 sentences. First, explain why this second piece of evidence matters. Then draw a conclusion.', acronymLetter: 'D', acronymTooltip: 'Detailed explanation', suggestions: easyAnalysisSuggestions2 },
    { id: 'conclusion_sentence', title: 'Concluding Sentence', instruction: 'Wrap up your paragraph. Start with a transition and restate your topic sentence in new words.', stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End', suggestions: [{ purpose: "Conclusion transitions", stems: [
        { stem: "In sum, ...", example: pairWithThesis("In sum, money is a vital resource for building a joyful life.") },
        { stem: "With all of this in mind, ...", example: pairWithThesis("With all of this in mind, it is clear that wealth and happiness are linked.") },
        { stem: "Altogether, ...", example: pairWithThesis("Altogether, these points show that while money is not everything, it is a key part of happiness.") }
    ]}] },
    ...checkingSequence
];

export const easyModeBody2Steps: Step[] = [
    { id: 'topic_sentence', title: 'Topic Sentence', instruction: 'Start with a topic sentence. State your second reason.', acronymLetter: 'T', acronymTooltip: 'Topic introduction', suggestions: [{ purpose: "Topic sentence examples", stems: [
        { stem: "A second reason placeholder_topic is ((pick one: harmful / helpful / useless / useful / necessary / the right move / the wrong move)) is ____.", example: pairWithThesis("A second reason money is useful is that it can increase a whole country's life satisfaction as the GDP rises.") },
        { stem: "Moreover, placeholder_reason demonstrates that placeholder_claim.", example: pairWithThesis("Moreover, the difference in wealthier countries' happiness demonstrates that money can buy happiness.") }
    ]}] },
    { id: 'evidence1', title: 'Introduce Evidence #1', instruction: 'Introduce your first piece of evidence. Use your own words, include the quote, and cite the source.', acronymLetter: 'I', acronymTooltip: 'Important evidence', suggestions: [{ purpose: "Quote introduction", stems: [
        { stem: 'For example, "______" (Source #, line #).', example: pairWithThesis('For example, "being able to go to the dentist without worrying about the bill is a sign of a better life" (Source 3, line 10).') }
    ]}] },
    { id: 'analyze1', title: 'Analyze Evidence #1', instruction: 'Write 2 sentences. First, explain why this evidence matters and how it supports your reason. Then add a second thought to go deeper.', acronymLetter: 'D', acronymTooltip: 'Detailed explanation', suggestions: easyAnalysisSuggestions1 },
    { id: 'evidence2', title: 'Introduce Evidence #2', instruction: 'Introduce a second piece of evidence to strengthen your argument.', acronymLetter: 'I', acronymTooltip: 'Important evidence', suggestions: [{ purpose: "Quote introduction", stems: [
        { stem: 'Moreover, Source # notes that "______" (line #).', example: pairWithThesis('Moreover, Source 1 notes that "the paper showed a rise in life satisfaction over countries worldwide as GDP rose" (line 23).') }
    ]}] },
    { id: 'analyze2', title: 'Analyze Evidence #2', instruction: 'Write 2 sentences. First, explain why this second piece of evidence matters. Then draw a conclusion.', acronymLetter: 'D', acronymTooltip: 'Detailed explanation', suggestions: easyAnalysisSuggestions2 },
    { id: 'conclusion_sentence', title: 'Concluding Sentence', instruction: 'Wrap up your paragraph. Start with a transition and restate your topic sentence in new words.', stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End', suggestions: [{ purpose: "Conclusion transitions", stems: [
        { stem: "Consequently, ...", example: pairWithThesis("Consequently, a stable income leads to a higher quality of life.") },
        { stem: "Accordingly, ...", example: pairWithThesis("Accordingly, we should focus on careers that provide both security and time.") },
        { stem: "In essence, ...", example: pairWithThesis("In essence, money buys the freedom to enjoy your life.") }
    ]}] },
    ...checkingSequence
];

export const easyModeBody3Steps: Step[] = [
    { id: 'topic_sentence', title: 'Topic Sentence', instruction: 'Start by stating the opposing view — the side you are NOT on.', acronymLetter: 'T', acronymTooltip: 'Topic introduction', suggestions: [{ purpose: "Counter-argument topic sentences", stems: [
        { stem: "The opposing view suggests that placeholder_counterargument.", example: pairWithThesis("The opposing view suggests that wealth creates a 'rich kid' stereotype that can be harmful to children.") },
        { stem: "It is often claimed by others that placeholder_counterargument.", example: pairWithThesis("It is often claimed by others that happiness satiates, or stops growing, once you have enough for your basic needs.") },
        { stem: "A common argument against this position is that placeholder_counterargument.", example: pairWithThesis("A common argument against this position is that material items provide only short-term satisfaction.") }
    ]}] },
    { id: 'evidence_counter_1', title: 'Introduce Counter-Evidence #1', instruction: 'Introduce a piece of evidence that supports the opposing view.', acronymLetter: 'I', acronymTooltip: 'Important evidence (for the other side)', suggestions: [{ purpose: "Counter-evidence introductions", stems: [
        { stem: 'A naysayer might suggest, "______________" (Source #, line #).', example: pairWithThesis("A naysayer might suggest, \"money doesn't make your family happy because you have to give them time\" (Source 2, line 8).") }
    ]}] },
    { id: 'rebuttal_1', title: 'Rebuttal #1', stepType: 'rebuttal', instruction: 'Write 2 sentences. First, look closely at what the opposing evidence really shows. Then explain why this point is wrong or weak.', acronymLetter: 'D', acronymTooltip: 'Detailed explanation (Rebuttal)', suggestions: easyRebuttalSuggestions },
    { id: 'evidence_counter_2', title: 'Introduce Counter-Evidence #2', instruction: 'Introduce a second piece of evidence for the opposing view.', acronymLetter: 'I', acronymTooltip: 'Important evidence (for the other side)', suggestions: [{ purpose: "Counter-evidence introductions", stems: [
        { stem: 'Additionally, placeholder_someone argues that "______" (Source #, line #).', example: pairWithThesis('Additionally, Source 2 argues that "money doesn\'t make your family happy because you have to give them time" (Source 2, line 8).') }
    ]}] },
    { id: 'rebuttal_2', title: 'Rebuttal #2', stepType: 'rebuttal', instruction: 'Write 2 sentences. First, look closely at what this opposing evidence really shows. Then explain why this second point is also wrong or weak.', acronymLetter: 'D', acronymTooltip: 'Detailed explanation (Rebuttal)', suggestions: easyRebuttalSuggestions },
    { id: 'conclusion_sentence_counter', title: 'Concluding Sentence', instruction: 'Wrap up by reinforcing YOUR own claim.', stepType: 'conclusion', acronymLetter: 'E', acronymTooltip: 'End (Bring it back to your side)', suggestions: [{ purpose: "Conclusion transitions", stems: [
        { stem: "Therefore, ...", example: pairWithCounter("Therefore, wealth remains a key factor in improving our quality of life.") },
        { stem: "Thus,", example: pairWithCounter("Thus, the evidence proves that money can indeed buy happiness.") },
        { stem: "With all of this in mind, ...", example: pairWithCounter("With all of this in mind, the benefits of wealth clearly outweigh the social concerns.") }
    ]}] },
    ...checkingSequence
];

export const easyModeConclusionSteps: Step[] = [
    { id: 'restate_claim', title: 'Restate Your Claim', stepType: 'conclusion', instruction: "Start your conclusion by restating your thesis in new words. Begin with a transition.", acronymLetter: 'X', acronymTooltip: 'EXplain the thesis again', suggestions: [{ purpose: "Transition options", stems: [
        { stem: "With all of this in mind, ...", example: pairWithThesis("With all of this in mind, it is clear that wealth and happiness are linked.") },
        { stem: "In sum, ...", example: pairWithThesis("In sum, money is a vital resource for building a joyful life.") },
        { stem: "Altogether, ...", example: pairWithThesis("Altogether, these points show that while money is not everything, it is a key part of happiness.") }
    ]}] },
    { id: 'restate_points', title: 'Restate Main Points', stepType: 'conclusion', instruction: "Briefly summarize the main reasons from your body paragraphs in 1–3 sentences.", acronymLetter: 'Y', acronymTooltip: 'Why is your claim true and important?', suggestions: [{ purpose: "Transition starters", stems: [
        { stem: "First of all," },
        { stem: "Additionally," },
        { stem: "Finally," }
    ]}] },
    { id: 'end_with_bang', title: 'End with a Bang!', stepType: 'conclusion', instruction: "End with a lasting thought that makes your reader keep thinking about your essay.", acronymLetter: 'Z', acronymTooltip: 'Zing them with a lasting thought', suggestions: [{ purpose: "Ending options", stems: [
        { stem: "Just as ___, we can now see that ___.", example: pairWithThesis("Just as I asked at the beginning whether money could buy happiness, we can now see that, used wisely, it absolutely can.") },
        { stem: "Looking back at ___, it is clear that ___.", example: pairWithThesis("Looking back at the question I opened with, it is clear that the link between financial security and happiness is undeniable.") },
        { stem: "Placeholder_topic matters deeply because ___.", example: pairWithThesis("Money matters deeply because it determines if a person has access to the basic needs of a healthy life.") }
    ]}] },
    ...checkingSequence
];

export const easyModeSteps: Record<string, Step[]> = {
    introduction: easyModeIntroSteps,
    body1: easyModeBody1Steps,
    body2: easyModeBody2Steps,
    body3: easyModeBody3Steps,
    conclusion: easyModeConclusionSteps,
};