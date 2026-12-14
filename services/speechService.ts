
import { GoogleGenAI, Modality } from "@google/genai";

/**
 * AUDIO ASSETS MAP
 * This serves as your recording script. 
 * 1. Record audio for these exact strings.
 * 2. Save as .mp3 files in your /public/audio/ folder using the suggested filename.
 * 3. Add the mapping below.
 */
const AUDIO_ASSETS: Record<string, string> = {
  "\"People who earn more money ... report higher life satisfaction\" (Source 1, line 4).": 'people_who_earn_more_money_report_higher_life_c1cc5b.mp3',
  "\"People who earn more money, according to several large surveys done over many years, report higher life satisfaction\" (Source 1, line 4).": 'people_who_earn_more_money_according_to_sever_601148.mp3',
  "\"They [the researchers] found that it [happiness] stops rising\" (Source 1, line 11).": 'they_the_researchers_found_that_it_happiness_dbaa1b.mp3',
  "\"They found that it stops rising\" (Source 1, line 11).": 'they_found_that_it_stops_rising_source_1_line_6770d8.mp3',
  "'Security' does not just mean safety from crime; it also means being able to afford your bills.": 'security_does_not_just_mean_safety_from_crime_f0995c.mp3',
  "A bonus of the decision ((pick one: was / is / will be)) that placeholder_consequence~or~result.": 'a_bonus_of_the_decision_pick_one_was_is_will_3666e4.mp3',
  "A bonus of the decision will be that you will have stories to tell for years.": 'a_bonus_of_the_decision_will_be_that_you_will_cfac49.mp3',
  "A case in point is _____, which reveals that ____.": 'a_case_in_point_is_which_reveals_that_50cb97.mp3',
  "A case in point is the rise in life satisfaction in Source 1, which reveals that money really does help people feel better.": 'a_case_in_point_is_the_rise_in_life_satisfact_d218ed.mp3',
  "A common argument against this position is that material items provide only short-term satisfaction.": 'a_common_argument_against_this_position_is_th_5f06b0.mp3',
  "A common argument against this position is that placeholder_counterargument.": 'a_common_argument_against_this_position_is_th_34a93c.mp3',
  "A common misconception is that more money always equals more happiness. Many people misunderstand the data and therefore believe a billionaire is infinitely happier than a teacher.": 'a_common_misconception_is_that_more_money_alw_8648e4.mp3',
  "A common misconception is that placeholder_counterclaim. Many people misunderstand placeholder_topic and therefore believe ___.": 'a_common_misconception_is_that_placeholdercou_e28f43.mp3',
  "A happy family will never happen unless you give them your time.": 'a_happy_family_will_never_happen_unless_you_g_ce4f07.mp3',
  "A high salary does more harm than good if it leads to a life filled with stress instead of joy.": 'a_high_salary_does_more_harm_than_good_if_it_2ba81c.mp3',
  "A high salary without any free time would be like owning a car with no gasoline, because you have something valuable but can't use it to go anywhere.": 'a_high_salary_without_any_free_time_would_be_7ad8e4.mp3',
  "A naysayer might suggest, \"______________\" (Source #, line #).": 'a_naysayer_might_suggest_source_line_caadfc.mp3',
  "A powerful supportive point is that \"______\" (Source #, line #).": 'a_powerful_supportive_point_is_that_source_li_452e8b.mp3',
  "A quote longer than four lines (about 40 words) is too long to sit inside a sentence. Either cut it down and mark the missing words with an ellipsis (...), or format it as a block quote: introduce it with a colon, start the quote on a new line, indent the whole quote, leave off the quotation marks, and put the citation after the final period.": 'a_quote_longer_than_four_lines_about_40_words_0aa381.mp3',
  "A second reason money is useful is that it can increase a whole country's life satisfaction as the GDP rises.": 'a_second_reason_money_is_useful_is_that_it_ca_19b9b5.mp3',
  "A second reason placeholder_topic is ((pick one: harmful / helpful / useful / useless / necessary / unnecessary)) is ____.": 'a_second_reason_placeholdertopic_is_pick_one_a393d9.mp3',
  "A second reason placeholder_topic is ((pick one: harmful / helpful / useless / useful / necessary / the right move / the wrong move)) is ____.": 'a_second_reason_placeholdertopic_is_pick_one_44ab35.mp3',
  "A second reason to agree that money buys happiness is the way it increases a whole country's life satisfaction.": 'a_second_reason_to_agree_that_money_buys_happ_859e11.mp3',
  "A second reason to agree that placeholder_claim is placeholder_reason.": 'a_second_reason_to_agree_that_placeholderclai_a677ed.mp3',
  "A strong hook is short and makes the reader curious about your topic. Try a different kind of hook: a question, a bold statement, a surprising fact, or a very short story.": 'a_strong_hook_is_short_and_makes_the_reader_c_bcc6a0.mp3',
  "A thesis statement answers the essay question with your claim and your reasons. List the reasons in the same order as your body paragraphs.": 'a_thesis_statement_answers_the_essay_question_fc5556.mp3',
  "A third reason money is helpful is that it allows families to travel and see the world together.": 'a_third_reason_money_is_helpful_is_that_it_al_8c7ed9.mp3',
  "A third reason placeholder_topic is ((pick one: harmful / helpful / unhelpful / healthy / unhealthy / useful / useless / necessary / unnecessary / the right move / the wrong move)) is ____.": 'a_third_reason_placeholdertopic_is_pick_one_h_e31d8f.mp3',
  "Above all,": 'above_all_e03e62.mp3',
  "Above all, ...": 'above_all_2d1199.mp3',
  "Above all, the memories we make are the true measure of our satisfaction.": 'above_all_the_memories_we_make_are_the_true_m_2970e4.mp3',
  "According to Source 2, \"people with savings worry less\" (line 3).": 'according_to_source_2_people_with_savings_wor_ae7388.mp3',
  "Accordingly, ...": 'accordingly_73b7b9.mp3',
  "Accordingly, focusing on experiences is the best path to satisfaction.": 'accordingly_focusing_on_experiences_is_the_be_2977cb.mp3',
  "Accordingly, we should focus on careers that provide both security and time.": 'accordingly_we_should_focus_on_careers_that_p_75d6d7.mp3',
  "Add a sentence about what has happened, or what could happen, because of this evidence.": 'add_a_sentence_about_what_has_happened_or_wha_410adb.mp3',
  "Add a sentence that makes the evidence easier to understand. You can define a word, explain how something works, or give an example.": 'add_a_sentence_that_makes_the_evidence_easier_d52d7e.mp3',
  "Add a sentence that says exactly how this evidence proves your point. Do not make the reader guess the connection.": 'add_a_sentence_that_says_exactly_how_this_evi_d4d954.mp3',
  "Add to an Existing Draft? Choose a draft or create a new one.": 'add_to_an_existing_draft_choose_a_draft_or_cr_54beb7.mp3',
  "Additionally,": 'additionally_fce522.mp3',
  "Additionally, Source # notes that \"______\" (line #).": 'additionally_source_notes_that_line_cf80ae.mp3',
  "Additionally, it is important to keep in mind that \"______\" (Source #, line #).": 'additionally_it_is_important_to_keep_in_mind_d215a6.mp3',
  "Additionally, it provides the security needed to focus on long-term goals.": 'additionally_it_provides_the_security_needed_3f747e.mp3',
  "Additionally, placeholder_someone argues that \"______\" (Source #, line #).": 'additionally_placeholdersomeone_argues_that_s_d94a25.mp3',
  "Additionally, placeholder_someone reminds us that \"______\" (Source #, line #).": 'additionally_placeholdersomeone_reminds_us_th_a506a8.mp3',
  "Additionally, placeholder_someone warns that \"______\" (Source #, line #).": 'additionally_placeholdersomeone_warns_that_so_e70eff.mp3',
  "Admittedly, many argue that “______” (Source #, line #).": 'admittedly_many_argue_that_source_line_5ec4d0.mp3',
  "Adversaries are quick to note that “_______” (Source #, line #).": 'adversaries_are_quick_to_note_that_source_lin_96e807.mp3',
  "All complete sentences start with a capital letter. Check whether you need to capitalize any of these letters.\\n\\nIf you skip this step, the other checking steps may not work correctly.": 'all_complete_sentences_start_with_a_capital_l_8ff033.mp3',
  "Almost Finished! Do you want to hear the paragraph out loud to check it one last time?": 'almost_finished_do_you_want_to_hear_the_parag_0f5c4f.mp3',
  "Along with this,": 'along_with_this_565d6f.mp3',
  "Along with this, opponents might argue that \"______\" (Source #, line #).": 'along_with_this_opponents_might_argue_that_so_0e5437.mp3',
  "Along with this, placeholder_someone provides further justification: \"______\" (Source #, line #).": 'along_with_this_placeholdersomeone_provides_f_cffd93.mp3',
  "Also, placeholder_someone complains that \"______\" (Source #, line #).": 'also_placeholdersomeone_complains_that_source_2d5d8a.mp3',
  "Also, placeholder_someone maintains that \"______\" (Source #, line #).": 'also_placeholdersomeone_maintains_that_source_c0663b.mp3',
  "Also, placeholder_someone warns that \"______\" (Source #, line #).": 'also_placeholdersomeone_warns_that_source_lin_54bc4c.mp3',
  "Also, the evidence shows that \"______\" (Source #, line #).": 'also_the_evidence_shows_that_source_line_cc308a.mp3',
  "Although a researcher could be biased because they want to find results, the information still seems reliable given that the study collected data from people across many different countries.": 'although_a_researcher_could_be_biased_because_39e8c4.mp3',
  "Although it may have seemed like ____, now it is apparent that ____.": 'although_it_may_have_seemed_like_now_it_is_ap_a0b262.mp3',
  "Although it may have seemed like money always creates greed, now it is apparent that it can actually cause security for parents.": 'although_it_may_have_seemed_like_money_always_8403eb.mp3',
  "Although it may not be a popular opinion, the facts are that placeholder_thesis~statement.": 'although_it_may_not_be_a_popular_opinion_the_9cfbc2.mp3',
  "Although it may not be a popular opinion, the facts are that wealth often brings more concerns than it solves, especially for children.": 'although_it_may_not_be_a_popular_opinion_the_412a30.mp3',
  "Although part of this claim is valid, it suffers from a flaw: specifically, it assumes all rich families ignore their children.": 'although_part_of_this_claim_is_valid_it_suffe_cbb799.mp3',
  "Although part of this claim is valid, it suffers from a flaw: specifically, placeholder_flaw.": 'although_part_of_this_claim_is_valid_it_suffe_478e6a.mp3',
  "Although placeholder_someone could be biased because they ___, the information still seems reliable, given that ___.": 'although_placeholdersomeone_could_be_biased_b_d99766.mp3',
  "Altogether, ...": 'altogether_d6a31e.mp3',
  "Altogether, these points show that while money isn't everything, it is a key part of happiness.": 'altogether_these_points_show_that_while_money_083826.mp3',
  "Analysis time! Different people see evidence in different ways. Show the reader WHY you think this evidence supports YOUR side. Do not just repeat the evidence; share your thought process.": 'analysis_time_different_people_see_evidence_i_9cc41f.mp3',
  "Analyze Evidence #1": 'analyze_evidence_1_e39bcc.mp3',
  "Analyze Evidence #2": 'analyze_evidence_2_4608c6.mp3',
  "Analyze Evidence #3": 'analyze_evidence_3_1fdff0.mp3',
  "Analyze it. Different people see evidence in different ways. Show the reader WHY you think this evidence supports YOUR side. Do not just repeat the evidence; share your thought process.": 'analyze_it_different_people_see_evidence_in_d_859bfd.mp3',
  "Analyze this second piece of evidence.": 'analyze_this_second_piece_of_evidence_81e331.mp3',
  "Analyze this second piece of evidence. Different people see evidence in different ways. Show the reader WHY you think this evidence supports YOUR side. Do not just repeat the evidence; share your thought process.": 'analyze_this_second_piece_of_evidence_differe_510448.mp3',
  "Analyze this third piece of evidence. Different people see evidence in different ways. Show the reader WHY you think this evidence supports YOUR side. Do not just repeat the evidence; share your thought process.": 'analyze_this_third_piece_of_evidence_differen_8c2958.mp3',
  "Another point to consider in support of placeholder_topic is placeholder_reason because ____.": 'another_point_to_consider_in_support_of_place_c3a8b0.mp3',
  "Another point to consider in support of wealth is the freedom it gives people to choose their own path in life.": 'another_point_to_consider_in_support_of_wealt_666f36.mp3',
  "Anyone who cares about placeholder_big~important~idea can see that our path to protecting it starts with placeholder_claim.": 'anyone_who_cares_about_placeholderbigimportan_b2d93d.mp3',
  "Anyone who cares about well-being can see that our path to protecting it starts with ensuring basic physical needs are met.": 'anyone_who_cares_about_wellbeing_can_see_that_91442b.mp3',
  "Anyone who hears this should feel hopeful since it shows that small investments in experience can add up to a lifetime of happiness.": 'anyone_who_hears_this_should_feel_hopeful_sin_4d6243.mp3',
  "Anyone who hears this should feel placeholder_emotion since ___.": 'anyone_who_hears_this_should_feel_placeholder_713e50.mp3',
  "Are you positive you understood the quote correctly? If you are unsure, get support so you can be confident this really is a counterargument.": 'are_you_positive_you_understood_the_quote_cor_693352.mp3',
  "Are you still there? Your timer has been paused. Press resume to keep working!": 'are_you_still_there_your_timer_has_been_pause_e90323.mp3',
  "Are you sure you understood the quote right, and it really is from the other side?": 'are_you_sure_you_understood_the_quote_right_a_2ccff4.mp3',
  "Are you sure you want to skip the question?": 'are_you_sure_you_want_to_skip_the_question_1889bd.mp3',
  "Are you sure? Only choose Third Reason if you have been including counterarguments and rebuttals throughout your other body paragraphs.": 'are_you_sure_only_choose_third_reason_if_you_077ceb.mp3',
  "Are your claim and your reasons clearly stated?": 'are_your_claim_and_your_reasons_clearly_state_aad8af.mp3',
  "Are your claim and your two (or three) reasons clearly stated?": 'are_your_claim_and_your_two_or_three_reasons_b712a7.mp3',
  "Are your quotes in the best order? (Think about whether this quote and analysis section should come before the first one.)": 'are_your_quotes_in_the_best_order_think_about_9cfec2.mp3',
  "As I mentioned at the start, ___ — and everything in this essay proves it.": 'as_i_mentioned_at_the_start_and_everything_in_e117d1.mp3',
  "As I mentioned at the start, money's value depends on how you use it — and everything in this essay proves it.": 'as_i_mentioned_at_the_start_moneys_value_depe_7e34bc.mp3',
  "As Source # puts it, \"______________\" (line #).": 'as_source_puts_it_line_31a2a7.mp3',
  "As a result, families with savings can handle an emergency without going into debt.": 'as_a_result_families_with_savings_can_handle_40198b.mp3',
  "As evidenced by placeholder_evidence~type, “______” (Source #, line #).": 'as_evidenced_by_placeholderevidencetype_sourc_ef41cf.mp3',
  "At first glance, this view seems convincing, but ___.": 'at_first_glance_this_view_seems_convincing_bu_48bbdf.mp3',
  "At first glance, this view seems convincing, but it ignores the fact that being poor causes much more stress than being 'stereotyped.'": 'at_first_glance_this_view_seems_convincing_bu_d75325.mp3',
  "Background info": 'background_info_29ab26.mp3',
  "Basic Checks": 'basic_checks_5f526d.mp3',
  "Because of placeholder_reason, placeholder_claim.": 'because_of_placeholderreason_placeholderclaim_b87bc1.mp3',
  "Because of placeholder_restate~key~point~from~quote, we can see that placeholder_reason must be taken seriously.": 'because_of_placeholderrestatekeypointfromquot_d525cf.mp3',
  "Because of the affordability it provides for important resources, money can buy happiness.": 'because_of_the_affordability_it_provides_for_f66075.mp3',
  "Because of the amount of moments we all have in our lives, and the time they can last as memories (hopefully good ones!), we can see that the argument for experiences must be taken seriously.": 'because_of_the_amount_of_moments_we_all_have_905cb7.mp3',
  "Because of this, families will be able to handle everyday costs without fear or tension.": 'because_of_this_families_will_be_able_to_hand_fd3037.mp3',
  "Because of this, placeholder_consequence~or~result.": 'because_of_this_placeholderconsequenceorresul_fdb5d2.mp3',
  "Because of this, we can conclude that ___.": 'because_of_this_we_can_conclude_that_03e4a8.mp3',
  "Because of this, we can conclude that we should prioritize experiences over material goods when deciding how to spend our money.": 'because_of_this_we_can_conclude_that_we_shoul_f16966.mp3',
  "Because the writer has deep knowledge about GDP, this idea that satisfaction rises with wealth is especially convincing.": 'because_the_writer_has_deep_knowledge_about_g_bab74c.mp3',
  "Because the writer, placeholder_someone, has deep knowledge about ___, this idea that placeholder_idea~from~quote is especially convincing.": 'because_the_writer_placeholdersomeone_has_dee_a06ead.mp3',
  "Begin the sentence with a transition word or phrase that shows how it connects to the sentence before it. Most transitions at the start of a sentence need a comma after them.": 'begin_the_sentence_with_a_transition_word_or_4ab052.mp3',
  "Being unable to afford healthcare is just as bad as if no hospitals or doctors existed at all.": 'being_unable_to_afford_healthcare_is_just_as_5e120b.mp3',
  "Beyond that, higher happiness in high-wealth countries demonstrates that money can buy happiness.": 'beyond_that_higher_happiness_in_highwealth_co_415934.mp3',
  "Beyond that, placeholder_reason demonstrates that placeholder_claim.": 'beyond_that_placeholderreason_demonstrates_th_857479.mp3',
  "Body Paragraph 1 (Reason 1)": 'body_paragraph_1_reason_1_58a9f3.mp3',
  "Body Paragraph 2 (Reason 2)": 'body_paragraph_2_reason_2_57040e.mp3',
  "Body Paragraph 3 (Counterargument or Reason 3)": 'body_paragraph_3_counterargument_or_reason_3_356c8d.mp3',
  "Bridge: Background Info": 'bridge_background_info_3a6427.mp3',
  "Bridge: Introduce the Counterargument": 'bridge_introduce_the_counterargument_eb27f7.mp3',
  "Bridge: Sum Up the Debate": 'bridge_sum_up_the_debate_a9091c.mp3',
  "Briefly summarize the main reasons from your body paragraphs in 1–3 sentences.": 'briefly_summarize_the_main_reasons_from_your_134fbc.mp3',
  "By accomplishing this, society takes a great leap toward improving the lives of citizens everywhere.": 'by_accomplishing_this_society_takes_a_great_l_987ccd.mp3',
  "By accomplishing this, society takes a great leap toward improving the lives of placeholder_group~of~people everywhere.": 'by_accomplishing_this_society_takes_a_great_l_860ae3.mp3',
  "Capitalization": 'capitalization_db097d.mp3',
  "Check Quotation Marks and Citations": 'check_quotation_marks_and_citations_5e28a8.mp3',
  "Check for Repetitiveness": 'check_for_repetitiveness_8a94e9.mp3',
  "Check that you have quotation marks before AND after every quote you used, and check that you cited where each quote came from.": 'check_that_you_have_quotation_marks_before_an_ef10f8.mp3',
  "Check the Flow": 'check_the_flow_3c0a60.mp3',
  "Check the highlighted parts. The punctuation marks may have an incorrect space BEFORE a punctuation mark or a missing space AFTER them.": 'check_the_highlighted_parts_the_punctuation_m_e21ee7.mp3',
  "Check the source. Did you write the quote exactly as it is in the source?": 'check_the_source_did_you_write_the_quote_exac_97fe7a.mp3',
  "Compare this to the previously noted placeholder_other~detail; they both ___.": 'compare_this_to_the_previously_noted_placehol_344dad.mp3',
  "Compare this to the previously noted rise in life rating; they both show that money and happiness are linked.": 'compare_this_to_the_previously_noted_rise_in_af965e.mp3',
  "Conclude the paragraph, reinforcing your reason.": 'conclude_the_paragraph_reinforcing_your_reaso_f77469.mp3',
  "Concluding Sentence": 'concluding_sentence_1e5e21.mp3',
  "Conclusion Paragraph": 'conclusion_paragraph_f72ede.mp3',
  "Consequently,": 'consequently_c9c442.mp3',
  "Consequently, ...": 'consequently_644ec7.mp3',
  "Consequently, a stable income leads to a higher quality of life.": 'consequently_a_stable_income_leads_to_a_highe_2e97eb.mp3',
  "Consequently, people with more money tend to live longer and healthier lives.": 'consequently_people_with_more_money_tend_to_l_d97552.mp3',
  "Consequently, the evidence strongly suggests placeholder_thesis~statement.": 'consequently_the_evidence_strongly_suggests_p_50899c.mp3',
  "Consequently, the evidence strongly suggests that a stable income is necessary for a high quality of life.": 'consequently_the_evidence_strongly_suggests_t_8983c9.mp3',
  "Consequently, we must ensure families have enough resources to thrive.": 'consequently_we_must_ensure_families_have_eno_af6334.mp3',
  "Conversely,": 'conversely_0a0505.mp3',
  "Conversely, financial stability provides a sense of peace.": 'conversely_financial_stability_provides_a_sen_0371d6.mp3',
  "Could anyone now argue that money is useless? No, because it clearly improves the quality of life.": 'could_anyone_now_argue_that_money_is_useless_051449.mp3',
  "Could anyone now argue that placeholder_counterargument is true? No, because ___.": 'could_anyone_now_argue_that_placeholdercounte_f18825.mp3',
  "Critics argue that money cannot buy happiness.": 'critics_argue_that_money_cannot_buy_happiness_fd6c0b.mp3',
  "Critics of this view often claim that \"______________\" (Source #, line #).": 'critics_of_this_view_often_claim_that_source_313813.mp3',
  "Despite its accuracy, the $75,000 limit cannot compete with the reality that a higher GDP leads to better hospitals and schools.": 'despite_its_accuracy_the_75000_limit_cannot_c_53b363.mp3',
  "Despite its accuracy, this cannot compete with the reality that ____.": 'despite_its_accuracy_this_cannot_compete_with_69c07d.mp3',
  "Details like placeholder_detail establish the truth of placeholder_claim in that ___.": 'details_like_placeholderdetail_establish_the_573af5.mp3',
  "Details like the GDP rise establish the truth of the claim in that money solves many physical problems.": 'details_like_the_gdp_rise_establish_the_truth_dfc423.mp3',
  "Did you add the citation in the right spot?": 'did_you_add_the_citation_in_the_right_spot_7c9833.mp3',
  "Did you avoid just repeating the thesis again?": 'did_you_avoid_just_repeating_the_thesis_again_6c87e6.mp3',
  "Did you avoid repeating yourself too heavily from your other analysis?": 'did_you_avoid_repeating_yourself_too_heavily_b62c5a.mp3',
  "Did you avoid seeming like you believe in both sides?": 'did_you_avoid_seeming_like_you_believe_in_bot_4a5d64.mp3',
  "Did you avoid using the exact same wording as your thesis?": 'did_you_avoid_using_the_exact_same_wording_as_1e5db9.mp3',
  "Did you avoid using the exact same wording as your topic sentence?": 'did_you_avoid_using_the_exact_same_wording_as_ca20ca.mp3',
  "Did you avoid using the exact same words as your topic sentence?": 'did_you_avoid_using_the_exact_same_words_as_y_3d0f3f.mp3',
  "Did you cite the source?": 'did_you_cite_the_source_6c4bee.mp3',
  "Did you comment on what has happened or what might happen because of this?": 'did_you_comment_on_what_has_happened_or_what_cd3bbf.mp3',
  "Did you connect it back to the reason in your topic sentence?": 'did_you_connect_it_back_to_the_reason_in_your_a223af.mp3',
  "Did you connect it back to the reason?": 'did_you_connect_it_back_to_the_reason_3ed72c.mp3',
  "Did you connect it to the main point?": 'did_you_connect_it_to_the_main_point_f2808a.mp3',
  "Did you connect this quote clearly to your topic sentence?": 'did_you_connect_this_quote_clearly_to_your_to_313998.mp3',
  "Did you connect this quote to your topic sentence to prove how it shows the reason and the claim?": 'did_you_connect_this_quote_to_your_topic_sent_32b2c8.mp3',
  "Did you connect this to your claim?": 'did_you_connect_this_to_your_claim_bc0058.mp3',
  "Did you connect this to your reason?": 'did_you_connect_this_to_your_reason_655684.mp3',
  "Did you cover all your main reasons and the main rebuttals you made of counterarguments?": 'did_you_cover_all_your_main_reasons_and_the_m_314503.mp3',
  "Did you define key terms so that the reader knows what you are really arguing?": 'did_you_define_key_terms_so_that_the_reader_k_2363ce.mp3',
  "Did you define key terms?": 'did_you_define_key_terms_5f8e79.mp3',
  "Did you draw a clear conclusion?": 'did_you_draw_a_clear_conclusion_6a868c.mp3',
  "Did you explain the importance of this detail?": 'did_you_explain_the_importance_of_this_detail_4eb7eb.mp3',
  "Did you explain the significance of this detail?": 'did_you_explain_the_significance_of_this_deta_318f9a.mp3',
  "Did you give a specific reason or argument from the other side?": 'did_you_give_a_specific_reason_or_argument_fr_dc6308.mp3',
  "Did you help the reader understand the evidence, for example by giving an example or comparing it to something?": 'did_you_help_the_reader_understand_the_eviden_eaaaa2.mp3',
  "Did you include an accurate citation of the source?": 'did_you_include_an_accurate_citation_of_the_s_15bb8a.mp3',
  "Did you introduce the quote smoothly?": 'did_you_introduce_the_quote_smoothly_b2a48c.mp3',
  "Did you introduce your second reason clearly?": 'did_you_introduce_your_second_reason_clearly_33306f.mp3',
  "Did you keep it general in this sentence? For example, 'ongoing dispute over school uniforms,' not 'some believe schools should require uniforms.'": 'did_you_keep_it_general_in_this_sentence_for_bb87c1.mp3',
  "Did you keep it short and general, without details or quotes? (If not, split the sentence so that the topic sentence comes first, then a new sentence with details.)": 'did_you_keep_it_short_and_general_without_det_04cfd2.mp3',
  "Did you keep it short and general? If you included details or quotes, split up the sentence.": 'did_you_keep_it_short_and_general_if_you_incl_40e6fc.mp3',
  "Did you keep your analysis related to the reason in your topic sentence?": 'did_you_keep_your_analysis_related_to_the_rea_188d26.mp3',
  "Did you make it clear that this is the other side's view?": 'did_you_make_it_clear_that_this_is_the_other_185cfc.mp3',
  "Did you make it obvious this is NOT your side, from how you introduced it?": 'did_you_make_it_obvious_this_is_not_your_side_83c5f1.mp3',
  "Did you make sure that the evidence really is for the other side? Check any words you aren't sure of.": 'did_you_make_sure_that_the_evidence_really_is_1e28d4.mp3',
  "Did you make sure you used different wording from your thesis (even if you reused a key word or two)?": 'did_you_make_sure_you_used_different_wording_f28177.mp3',
  "Did you mean to add a counterargument connected to this paragraph?": 'did_you_mean_to_add_a_counterargument_connect_cc7289.mp3',
  "Did you pick believable, solid evidence for the other side?": 'did_you_pick_believable_solid_evidence_for_th_e8db7b.mp3',
  "Did you present the counterargument fairly? Don't twist their words or make their idea seem dumber than it really is.": 'did_you_present_the_counterargument_fairly_do_5bdab8.mp3',
  "Did you present the other side fairly?": 'did_you_present_the_other_side_fairly_053c3d.mp3',
  "Did you present the other side's claim fairly?": 'did_you_present_the_other_sides_claim_fairly_2d10bd.mp3',
  "Did you put your reasons in the same order as you did in your body paragraphs?": 'did_you_put_your_reasons_in_the_same_order_as_7ed0db.mp3',
  "Did you reinforce your reason clearly?": 'did_you_reinforce_your_reason_clearly_b8f510.mp3',
  "Did you restate your claim and reason in a new way?": 'did_you_restate_your_claim_and_reason_in_a_ne_50e9af.mp3',
  "Did you restate your point using fresh wording?": 'did_you_restate_your_point_using_fresh_wordin_d2a37c.mp3',
  "Did you say the reason in a new way than you did in your thesis statement?": 'did_you_say_the_reason_in_a_new_way_than_you_74cad5.mp3',
  "Did you say the reason in a new way than you did in your thesis statement? (Exact repetition gets boring, but reusing key words is fine.)": 'did_you_say_the_reason_in_a_new_way_than_you_8d3234.mp3',
  "Did you select background information with your claim in mind, including the facts readers need to know so that they will believe you?": 'did_you_select_background_information_with_yo_1b3945.mp3',
  "Did you start with a transition word or phrase that goes with a second body paragraph?": 'did_you_start_with_a_transition_word_or_phras_08b84a.mp3',
  "Did you stay on topic?": 'did_you_stay_on_topic_374987.mp3',
  "Did you stay on topic? The debate should basically be a restatement of the essay question if there was one.": 'did_you_stay_on_topic_the_debate_should_basic_c2ea87.mp3',
  "Did you use a conclusive transition word or phrase at the start, with a comma after it?": 'did_you_use_a_conclusive_transition_word_or_p_f305c3.mp3',
  "Did you use a conclusive transition word or phrase?": 'did_you_use_a_conclusive_transition_word_or_p_5f697d.mp3',
  "Did you use a correct, accurate citation?": 'did_you_use_a_correct_accurate_citation_248895.mp3',
  "Did you use a strong conclusive transition word or phrase at the start, with a comma after it?": 'did_you_use_a_strong_conclusive_transition_wo_da9836.mp3',
  "Did you use a transition so this sentence flows from the last sentence and is clearly an additional detail?": 'did_you_use_a_transition_so_this_sentence_flo_cb4670.mp3',
  "Did you use a transition so this sentence flows from the topic sentence?": 'did_you_use_a_transition_so_this_sentence_flo_8cc2a4.mp3',
  "Did you use a transition word or phrase that goes with a second paragraph, like 'Moreover,' 'Also,' 'In addition,' or 'A second reason'?": 'did_you_use_a_transition_word_or_phrase_that_393183.mp3',
  "Did you use a transition word or phrase that goes with a second paragraph?": 'did_you_use_a_transition_word_or_phrase_that_3d6148.mp3',
  "Did you use a transition word or phrase that makes sense for a first paragraph?": 'did_you_use_a_transition_word_or_phrase_that_aca45e.mp3',
  "Did you use a transition?": 'did_you_use_a_transition_31b66e.mp3',
  "Did you use a word like 'dispute,' 'controversial,' or 'debate'?": 'did_you_use_a_word_like_dispute_controversial_2276ba.mp3',
  "Did you use different wording from the thesis statement, even if you repeated a key word or two?": 'did_you_use_different_wording_from_the_thesis_f90640.mp3',
  "Did you use different wording than the topic sentence?": 'did_you_use_different_wording_than_the_topic_d3b218.mp3',
  "Did you use new wording instead of repeating yourself?": 'did_you_use_new_wording_instead_of_repeating_23d32e.mp3',
  "Did you use words to make it clear that this is the view you will DISAGREE with?": 'did_you_use_words_to_make_it_clear_that_this_b5bbfb.mp3',
  "Did you use words to make it clear this is NOT your side?": 'did_you_use_words_to_make_it_clear_this_is_no_89ab68.mp3',
  "Dissenters would declare that “______” (Source #, line #).": 'dissenters_would_declare_that_source_line_e34a9c.mp3',
  "Do not stop at what the quote says. Add a sentence that explains why it matters.": 'do_not_stop_at_what_the_quote_says_add_a_sent_0f38bc.mp3',
  "Do you want help with your paragraph?": 'do_you_want_help_with_your_paragraph_c58c46.mp3',
  "Do you want to add another piece of evidence?": 'do_you_want_to_add_another_piece_of_evidence_9a74c3.mp3',
  "Do you want to add more evidence?": 'do_you_want_to_add_more_evidence_28ccb3.mp3',
  "Do you want to hear the directions read out loud?": 'do_you_want_to_hear_the_directions_read_out_l_c2d353.mp3',
  "Do you want to see a timer while you work? If so, do you want it to count up or count down?": 'do_you_want_to_see_a_timer_while_you_work_if_c24761.mp3',
  "Does it connect back to your main claim?": 'does_it_connect_back_to_your_main_claim_b735c7.mp3',
  "Does it feel like a firm conclusion?": 'does_it_feel_like_a_firm_conclusion_28dc24.mp3',
  "Does it flow well from the sentence before it? (If not, add another sentence to get from one to the other.)": 'does_it_flow_well_from_the_sentence_before_it_c849b6.mp3',
  "Does it introduce the main point of this paragraph?": 'does_it_introduce_the_main_point_of_this_para_b558b7.mp3',
  "Does it set up the reader for the next paragraph without giving away details?": 'does_it_set_up_the_reader_for_the_next_paragr_7432c5.mp3',
  "Does the hook clearly relate to your essay topic?": 'does_the_hook_clearly_relate_to_your_essay_to_994725.mp3',
  "Does the hook transition smoothly into the next sentence?": 'does_the_hook_transition_smoothly_into_the_ne_161b85.mp3',
  "Does the hook transition smoothly into the next sentence? (If not, extend the hook with another sentence or two.)": 'does_the_hook_transition_smoothly_into_the_ne_2d4d1e.mp3',
  "Does the paragraph feel complete?": 'does_the_paragraph_feel_complete_9203bf.mp3',
  "Does the reason come from your thesis statement?": 'does_the_reason_come_from_your_thesis_stateme_d0bde0.mp3',
  "Does the sentence before it connect the evidence in the paragraph well enough? (If not, add a sentence.)": 'does_the_sentence_before_it_connect_the_evide_89f9d1.mp3',
  "Does the sentence reflect details from the paragraph without getting into them too deeply?": 'does_the_sentence_reflect_details_from_the_pa_9920ad.mp3',
  "Does the sentence reflect new insights from the body paragraphs without getting too detailed?": 'does_the_sentence_reflect_new_insights_from_t_11952a.mp3',
  "Does the sentence reflect the details and analysis from this paragraph, without being too detailed?": 'does_the_sentence_reflect_the_details_and_ana_0a32e2.mp3',
  "Does the sentence reflect the rebuttal and analysis you did in this paragraph?": 'does_the_sentence_reflect_the_rebuttal_and_an_f581ef.mp3',
  "Does the whole sentence flow like a regular sentence, including both the introduction and the quote?": 'does_the_whole_sentence_flow_like_a_regular_s_d71710.mp3',
  "Does the whole sentence, including your introduction starter, make sense and flow?": 'does_the_whole_sentence_including_your_introd_e4067b.mp3',
  "Does this counterargument have something to do with the rest of this paragraph?": 'does_this_counterargument_have_something_to_d_abdaeb.mp3',
  "Does this end on a strong note for YOUR side?": 'does_this_end_on_a_strong_note_for_your_side_6f377b.mp3',
  "Does this evidence directly support your reason and fit in this paragraph?": 'does_this_evidence_directly_support_your_reas_bff503.mp3',
  "Does this evidence make sense as the second piece? (If not, switch it with the first evidence.)": 'does_this_evidence_make_sense_as_the_second_p_810d01.mp3',
  "Does this give a sense of wrapping things up?": 'does_this_give_a_sense_of_wrapping_things_up_f6981b.mp3',
  "Does this introduce a brand new reason that is different from other paragraphs?": 'does_this_introduce_a_brand_new_reason_that_i_cc8b1c.mp3',
  "Does this sentence sound different enough from the first paragraph's topic sentence?": 'does_this_sentence_sound_different_enough_fro_d6f11b.mp3',
  "Does this state a specific argument from the other side?": 'does_this_state_a_specific_argument_from_the_73b14d.mp3',
  "Does your ending leave the reader with a clear final thought?": 'does_your_ending_leave_the_reader_with_a_clea_da96bf.mp3',
  "Does your sentence reflect the rebuttal and analysis from your paragraph?": 'does_your_sentence_reflect_the_rebuttal_and_a_1ee4d6.mp3',
  "Does your thesis statement answer the essay prompt?": 'does_your_thesis_statement_answer_the_essay_p_667251.mp3',
  "Each year, over 7 billion people will have to decide what matters most: money or memories.": 'each_year_over_7_billion_people_will_have_to_9f0ec4.mp3',
  "Each year, over placeholder_number people will ___.": 'each_year_over_placeholdernumber_people_will_cba3ca.mp3',
  "End this sentence with a period right after the main idea. Then move the details or the quote into a new sentence that comes next.": 'end_this_sentence_with_a_period_right_after_t_3cbc1a.mp3',
  "End with a Bang!": 'end_with_a_bang_6160ba.mp3',
  "End with a lasting thought that makes your reader keep thinking about your essay.": 'end_with_a_lasting_thought_that_makes_your_re_27a3c1.mp3',
  "End with one strong final thought: a call to action, a big idea, a look to the future, or an echo of your hook.": 'end_with_one_strong_final_thought_a_call_to_a_4f0ace.mp3',
  "End your introduction with your thesis statement. State your claim and the reasons you will prove.": 'end_your_introduction_with_your_thesis_statem_5453da.mp3',
  "Equally important,": 'equally_important_57bb27.mp3',
  "Equally important, Source # states that \"______\" (line #).": 'equally_important_source_states_that_line_9a32ed.mp3',
  "Eventually, a deeper sense of peace will ensue as families realize they do not need to stress over bills.": 'eventually_a_deeper_sense_of_peace_will_ensue_8872f3.mp3',
  "Eventually, placeholder_consequence~or~result will ensue as ___.": 'eventually_placeholderconsequenceorresult_wil_61ea21.mp3',
  "Evidence #1 Choice": 'evidence_1_choice_b1ae45.mp3',
  "Evidence #2 Choice": 'evidence_2_choice_8ebf96.mp3',
  "Evidence like “___” supports my stance (Source #, line #).": 'evidence_like_supports_my_stance_source_line_08dda4.mp3',
  "Evidently, placeholder_reason is true due to placeholder_restate~key~point~from_quote.": 'evidently_placeholderreason_is_true_due_to_pl_dd7d7f.mp3',
  "Evidently, that income buys security is true due the lowered anxiety that comes from knowing you can pay rent each month without trouble.": 'evidently_that_income_buys_security_is_true_d_4c4950.mp3',
  "Explain why this point is wrong or weak.": 'explain_why_this_point_is_wrong_or_weak_c3d8b3.mp3',
  "Explain why this second point is also incorrect.": 'explain_why_this_second_point_is_also_incorre_5dc219.mp3',
  "Families with financial stability will face positive outcomes, because they can afford better education.": 'families_with_financial_stability_will_face_p_064e34.mp3',
  "Finally,": 'finally_ad6bfb.mp3',
  "Finally, end with a bang! Zing your reader with a lasting thought that makes them keep thinking about your essay.": 'finally_end_with_a_bang_zing_your_reader_with_204795.mp3',
  "Finally, placeholder_reason demonstrates that placeholder_claim.": 'finally_placeholderreason_demonstrates_that_p_a65ba8.mp3',
  "Finally, the ability to collect precious family memories demonstrates that money can buy happiness.": 'finally_the_ability_to_collect_precious_famil_c7cc26.mp3',
  "Finally, we must consider how money is helpful due to the way it allows us to support charities and help others.": 'finally_we_must_consider_how_money_is_helpful_db33e7.mp3',
  "Finally, we must consider how placeholder_topic is ((pick one: harmful / helpful / unhelpful / healthy / unhealthy / useful / useless / necessary / unnecessary / the right move / the wrong move)) due to ____.": 'finally_we_must_consider_how_placeholdertopic_7781b6.mp3',
  "Financial safety is so important to families because the debate does not end here in the battle for a better quality of life.": 'financial_safety_is_so_important_to_families_b59ee3.mp3',
  "Finish your thinking. Tell the reader what this evidence proves.": 'finish_your_thinking_tell_the_reader_what_thi_2c5804.mp3',
  "First and foremost, lower stress over cost of living demonstrates that money can buy happiness.": 'first_and_foremost_lower_stress_over_cost_of_316fd1.mp3',
  "First and foremost, placeholder_reason demonstrates that placeholder_claim.": 'first_and_foremost_placeholderreason_demonstr_4e1d28.mp3',
  "First of all,": 'first_of_all_54229f.mp3',
  "First,": 'first_567ac0.mp3',
  "First, you should build a savings account for emergencies.": 'first_you_should_build_a_savings_account_for_b95d15.mp3',
  "For confirmation of this argument, notice that “____” (Source #, line #).": 'for_confirmation_of_this_argument_notice_that_908b8c.mp3',
  "For example,": 'for_example_cabbc1.mp3',
  "For example, \"______\" (Source #, line #).": 'for_example_source_line_ce3583.mp3',
  "For example, ____.": 'for_example_65377b.mp3',
  "For example, being able to go to the dentist without worrying about the bill is a sign of a better life.": 'for_example_being_able_to_go_to_the_dentist_w_7bfdb2.mp3',
  "For example, it can pay for a family vacation that strengthens bonds.": 'for_example_it_can_pay_for_a_family_vacation_4b9ad4.mp3',
  "For families, this means that time is the most valuable currency of all.": 'for_families_this_means_that_time_is_the_most_da4921.mp3',
  "For instance,": 'for_instance_b3adae.mp3',
  "For instance, \"______\" (Source #, line #).": 'for_instance_source_line_d75d5c.mp3',
  "For instance, \"people with savings worry less\" (Source 2, line 3).": 'for_instance_people_with_savings_worry_less_s_e033a1.mp3',
  "For instance, it can pay for a reliable car or a safe home.": 'for_instance_it_can_pay_for_a_reliable_car_or_3236fd.mp3',
  "For one thing,": 'for_one_thing_1356bb.mp3',
  "For placeholder_group~of~people, this means ___.": 'for_placeholdergroupofpeople_this_means_27a5ce.mp3',
  "For this first body paragraph, do you want to focus only on your side, or do you want to include a relevant counterargument?": 'for_this_first_body_paragraph_do_you_want_to_59dab5.mp3',
  "For this third reason, do you want to focus only on your side, or do you want to include a relevant counterargument?": 'for_this_third_reason_do_you_want_to_focus_on_47f4c7.mp3',
  "For those interested in placeholder_topic, an important question is: placeholder_restate_the_question.": 'for_those_interested_in_placeholdertopic_an_i_ff2c23.mp3',
  "For those interested in quality of life, an important question is: can a person be truly happy without a large bank account?": 'for_those_interested_in_quality_of_life_an_im_de0a47.mp3',
  "For your second body paragraph, will you focus on your side or bring in a counterargument?": 'for_your_second_body_paragraph_will_you_focus_2c6a6a.mp3',
  "Furthermore,": 'furthermore_a56c89.mp3',
  "Furthermore, ...": 'furthermore_61ec8f.mp3',
  "Furthermore, a powerful supportive point is that \"______\" (Source #, line #).": 'furthermore_a_powerful_supportive_point_is_th_692c84.mp3',
  "Furthermore, another naysayer might suggest that \"______\" (Source #, line #).": 'furthermore_another_naysayer_might_suggest_th_b9df9b.mp3',
  "Furthermore, money proves to be the right choice in that it reduces the stress caused by not being able to afford basic needs.": 'furthermore_money_proves_to_be_the_right_choi_3e18f5.mp3',
  "Furthermore, money removes the stress of poverty and pays for experiences that become lasting memories.": 'furthermore_money_removes_the_stress_of_pover_f77b1b.mp3',
  "Furthermore, placeholder_someone endorses the idea because \"______\" (Source #, line #).": 'furthermore_placeholdersomeone_endorses_the_i_0cdf6f.mp3',
  "Furthermore, placeholder_someone insists that \"______\" (Source #, line #).": 'furthermore_placeholdersomeone_insists_that_s_3bff6b.mp3',
  "Furthermore, placeholder_someone points out that \"______\" (Source #, line #).": 'furthermore_placeholdersomeone_points_out_tha_5ea047.mp3',
  "Furthermore, placeholder_topic proves to be ((pick one: the right choice / the wrong choice)) in that ____.": 'furthermore_placeholdertopic_proves_to_be_pic_22ceeb.mp3',
  "Furthermore, some people are swayed by evidence such as this: \"______\" (Source #, line #).": 'furthermore_some_people_are_swayed_by_evidenc_71229f.mp3',
  "Furthermore, these memories often grow more valuable over time.": 'furthermore_these_memories_often_grow_more_va_52d69f.mp3',
  "Future happiness absolutely depends on this choice; after all, you only have one life to live.": 'future_happiness_absolutely_depends_on_this_c_b91827.mp3',
  "GDP means Gross Domestic Product, which is a way to measure how much money a whole country is making.": 'gdp_means_gross_domestic_product_which_is_a_w_2f6b5c.mp3',
  "GDP means the total value of everything a country produces in one year.": 'gdp_means_the_total_value_of_everything_a_cou_8c02c2.mp3',
  "Give the reader what they need before they can follow your argument: what the topic is, what key terms mean, and what has happened so far. Cut anything that does not help your claim.": 'give_the_reader_what_they_need_before_they_ca_e1f82d.mp3',
  "Have you ever considered ___?": 'have_you_ever_considered_65e24c.mp3',
  "Have you ever considered if a high salary is actually the key to a joyful life?": 'have_you_ever_considered_if_a_high_salary_is_4fcb4c.mp3',
  "Have you ever considered if a high salary is really the key to a joyful life?": 'have_you_ever_considered_if_a_high_salary_is_bc7fcf.mp3',
  "Have you ever wondered whether a bigger paycheck would really make you happier?": 'have_you_ever_wondered_whether_a_bigger_paych_994684.mp3',
  "Having a better life matters because it gives people the freedom to focus on their passions.": 'having_a_better_life_matters_because_it_gives_554d2f.mp3',
  "Hence,": 'hence_30d72d.mp3',
  "Hence, the evidence clearly demonstrates that placeholder_thesis~statement.": 'hence_the_evidence_clearly_demonstrates_that_88bf08.mp3',
  "Hence, the evidence clearly demonstrates that wealth contributes to life satisfaction by improving healthcare and providing travel opportunities.": 'hence_the_evidence_clearly_demonstrates_that_9081f6.mp3',
  "Hence, the evidence proves that experiences are worth the investment.": 'hence_the_evidence_proves_that_experiences_ar_de4e5c.mp3',
  "Here, the word 'dimension' can be defined as a specific part or aspect of someone's well-being.": 'here_the_word_dimension_can_be_defined_as_a_s_9ab020.mp3',
  "Here, the word placeholder_word can be defined as ___.": 'here_the_word_placeholderword_can_be_defined_38de27.mp3',
  "Hook Your Reader": 'hook_your_reader_a6788e.mp3',
  "Hook sentence": 'hook_sentence_4587e7.mp3',
  "How much should I write? Write at least 1 sentence for each section, but if you need more than 1 sentence to do what you need to do, then go ahead!": 'how_much_should_i_write_write_at_least_1_sent_5a21c7.mp3',
  "How will you plan your essay? Type it here, or on paper.": 'how_will_you_plan_your_essay_type_it_here_or_e9c1d6.mp3',
  "How will you write your paragraph? Type it here, or on paper.": 'how_will_you_write_your_paragraph_type_it_her_fb7512.mp3',
  "How would you like to start? Use a saved draft in my browser, upload from Google Drive, or paste in your essay.": 'how_would_you_like_to_start_use_a_saved_draft_a2f41f.mp3',
  "However,": 'however_09d663.mp3',
  "However, research shows that having enough money actually increases life satisfaction.": 'however_research_shows_that_having_enough_mon_e84e51.mp3',
  "I can still remember the exact moment when I realized that a vacation stayed with me much longer than a new video game.": 'i_can_still_remember_the_exact_moment_when_i_9cb3df.mp3',
  "I can still remember the exact moment when...": 'i_can_still_remember_the_exact_moment_when_56cf2c.mp3',
  "I urge that we immediately placeholder_suggested~action so that ___.": 'i_urge_that_we_immediately_placeholdersuggest_07bb87.mp3',
  "I urge that we immediately value experiences over objects so that we can find true joy.": 'i_urge_that_we_immediately_value_experiences_9d6b81.mp3',
  "I've removed one incorrect option to help you out!": 'ive_removed_one_incorrect_option_to_help_you_9b9233.mp3',
  "Identify the topic that people are arguing about; point out what is being debated.": 'identify_the_topic_that_people_are_arguing_ab_7cb0af.mp3',
  "If a specific group or organization makes this argument (like parents, doctors, students, the government, the ACLU...), did you mention them?": 'if_a_specific_group_or_organization_makes_thi_c9a01c.mp3',
  "If a specific person, group, or organization believes this, did you mention them?": 'if_a_specific_person_group_or_organization_be_653a2c.mp3',
  "If that idea feels placeholder_flaw, that is because _____.": 'if_that_idea_feels_placeholderflaw_that_is_be_4f6273.mp3',
  "If that idea feels weak, that is because it only focuses on a small group of people instead of the whole world.": 'if_that_idea_feels_weak_that_is_because_it_on_b47791.mp3',
  "Imagine a world where ___.": 'imagine_a_world_where_fa7ff8.mp3',
  "Imagine a world where every person had enough money to be safe, healthy, and happy.": 'imagine_a_world_where_every_person_had_enough_aa31a9.mp3',
  "Important parts of the financial security process include planning the trip and enjoying the positive memories later.": 'important_parts_of_the_financial_security_pro_6be413.mp3',
  "Important parts of the placeholder_topic process include ____.": 'important_parts_of_the_placeholdertopic_proce_561b7e.mp3',
  "In a word,": 'in_a_word_0c798d.mp3',
  "In addition to previous points, money can buy happiness because a higher income ensures that children have every opportunity to succeed.": 'in_addition_to_previous_points_money_can_buy_d6e8d0.mp3',
  "In addition to previous points, placeholder_claim is true because placeholder_reason.": 'in_addition_to_previous_points_placeholdercla_e2e9f8.mp3',
  "In addition, adversaries are quick to note that \"______\" (Source #, line #).": 'in_addition_adversaries_are_quick_to_note_tha_f26b58.mp3',
  "In addition, as Source # puts it, \"______\" (line #).": 'in_addition_as_source_puts_it_line_d453f6.mp3',
  "In addition, dissenters would declare that \"______\" (Source #, line #).": 'in_addition_dissenters_would_declare_that_sou_426531.mp3',
  "In addition, it is difficult to argue with facts such as \"____\" (Source #, line #).": 'in_addition_it_is_difficult_to_argue_with_fac_d87d00.mp3',
  "In addition, money pays for experiences that families remember.": 'in_addition_money_pays_for_experiences_that_f_7a9c1a.mp3',
  "In addition, placeholder_someone maintains that \"______\" (Source #, line #).": 'in_addition_placeholdersomeone_maintains_that_50aac6.mp3',
  "In addition, placeholder_someone reminds us that \"______\" (Source #, line #).": 'in_addition_placeholdersomeone_reminds_us_tha_550c39.mp3',
  "In contrast to the earlier suggestion that ___, this makes the point that ___.": 'in_contrast_to_the_earlier_suggestion_that_th_ea3fd5.mp3',
  "In contrast to the earlier suggestion that money only buys objects, this makes the point that it can also buy lasting memories.": 'in_contrast_to_the_earlier_suggestion_that_mo_dd555b.mp3',
  "In conversations about placeholder_topic, a noteworthy dispute is ___.": 'in_conversations_about_placeholdertopic_a_not_65d736.mp3',
  "In conversations about wealth, a noteworthy dispute is whether a high income actually leads to a better life.": 'in_conversations_about_wealth_a_noteworthy_di_4adb96.mp3',
  "In discussions of economics, a perennial debate has been the relationship between GDP and life satisfaction.": 'in_discussions_of_economics_a_perennial_debat_28d761.mp3',
  "In discussions of placeholder_topic, a perennial debate has been ___.": 'in_discussions_of_placeholdertopic_a_perennia_1b3d21.mp3',
  "In essence, ...": 'in_essence_e1101f.mp3',
  "In essence, money buys the freedom to enjoy your life.": 'in_essence_money_buys_the_freedom_to_enjoy_yo_a46be1.mp3',
  "In fact, however, money cannot buy happiness because it often leads to less time with family and creates social stereotypes.": 'in_fact_however_money_cannot_buy_happiness_be_2892e8.mp3',
  "In fact, however, placeholder_thesis~statement.": 'in_fact_however_placeholderthesisstatement_b6f938.mp3',
  "In other words,": 'in_other_words_0b53b8.mp3',
  "In other words, one can have a large bank account but still feel empty if they lack relationships.": 'in_other_words_one_can_have_a_large_bank_acco_90cc5e.mp3',
  "In other words, this demonstrates that ___.": 'in_other_words_this_demonstrates_that_e1495b.mp3',
  "In other words, this demonstrates that the real value of money is measured not in what you own, but in what you experience.": 'in_other_words_this_demonstrates_that_the_rea_02d974.mp3',
  "In other words, this is direct proof that money is a key ingredient in a happy, healthy life.": 'in_other_words_this_is_direct_proof_that_mone_cc49e5.mp3',
  "In other words, this is direct proof that placeholder_claim.": 'in_other_words_this_is_direct_proof_that_plac_61f4df.mp3',
  "In sum, ...": 'in_sum_01e01f.mp3',
  "In sum, a stable income leads to a higher quality of life.": 'in_sum_a_stable_income_leads_to_a_higher_qual_baa1a0.mp3',
  "In sum, money gives families the security they need to enjoy their lives.": 'in_sum_money_gives_families_the_security_they_bcc93b.mp3',
  "In sum, money is a tool for happiness, even if it comes with minor social challenges.": 'in_sum_money_is_a_tool_for_happiness_even_if_6c7504.mp3',
  "In sum, money is a vital resource for building a joyful life.": 'in_sum_money_is_a_vital_resource_for_building_1859b2.mp3',
  "In sum, these arguments cannot outweigh the strengths of those for [your claim].": 'in_sum_these_arguments_cannot_outweigh_the_st_010e18.mp3',
  "In sum, these arguments cannot outweigh the strengths of those for spending money on positive memories.": 'in_sum_these_arguments_cannot_outweigh_the_st_1538a5.mp3',
  "In support of this claim, it is clear that money is useful because it allows people to afford healthcare and safe housing.": 'in_support_of_this_claim_it_is_clear_that_mon_7e7d31.mp3',
  "In support of this claim, it is clear that money is useful since it allows people to afford healthcare and safe housing.": 'in_support_of_this_claim_it_is_clear_that_mon_89e48c.mp3',
  "In support of this claim, it is clear that placeholder_topic is ((pick one: harmful / helpful / useful / useless / necessary / unnecessary)) because placeholder_reason.": 'in_support_of_this_claim_it_is_clear_that_pla_919d43.mp3',
  "In support of this claim, it is clear that placeholder_topic since placeholder_reason.": 'in_support_of_this_claim_it_is_clear_that_pla_394734.mp3',
  "In the field of placeholder_topic, there is dissension over ___.": 'in_the_field_of_placeholdertopic_there_is_dis_ca340e.mp3',
  "In the field of psychology, there is dissension over whether material goods can provide long-term happiness.": 'in_the_field_of_psychology_there_is_dissensio_c3b78a.mp3',
  "In the first place,": 'in_the_first_place_5210be.mp3',
  "In this context, the term 'satiate' signifies that happiness reaches a maximum point and stops growing.": 'in_this_context_the_term_satiate_signifies_th_dbc869.mp3',
  "In this context, the term placeholder_word signifies ___.": 'in_this_context_the_term_placeholderword_sign_876802.mp3',
  "Include Counterargument?": 'include_counterargument_e1086a.mp3',
  "Instead of 'Having money is helpful,' try 'Financial safety produces results.'": 'instead_of_having_money_is_helpful_try_financ_8383ca.mp3',
  "Instead of 'Money is beneficial,' try 'A stable income is valuable.'": 'instead_of_money_is_beneficial_try_a_stable_i_541288.mp3',
  "Introduce Counter-Evidence": 'introduce_counterevidence_633d63.mp3',
  "Introduce Counter-Evidence #1": 'introduce_counterevidence_1_c8c4a6.mp3',
  "Introduce Counter-Evidence #2": 'introduce_counterevidence_2_bc6ae3.mp3',
  "Introduce Counter-Evidence #3": 'introduce_counterevidence_3_1e6728.mp3',
  "Introduce Evidence #1": 'introduce_evidence_1_023d76.mp3',
  "Introduce Evidence #2": 'introduce_evidence_2_cd4beb.mp3',
  "Introduce Evidence #3": 'introduce_evidence_3_bb223e.mp3',
  "Introduce a piece of evidence for the other side.": 'introduce_a_piece_of_evidence_for_the_other_s_c61d7e.mp3',
  "Introduce a piece of evidence that supports the opposing view.": 'introduce_a_piece_of_evidence_that_supports_t_ed20d9.mp3',
  "Introduce a second piece of evidence for the opposing view.": 'introduce_a_second_piece_of_evidence_for_the_7a5cc9.mp3',
  "Introduce a second piece of evidence for the other side.": 'introduce_a_second_piece_of_evidence_for_the_a0c4d3.mp3',
  "Introduce a second piece of evidence to strengthen your argument.": 'introduce_a_second_piece_of_evidence_to_stren_e02347.mp3',
  "Introduce a third piece of evidence for the other side.": 'introduce_a_third_piece_of_evidence_for_the_o_efe312.mp3',
  "Introduce counterargument": 'introduce_counterargument_06a5db.mp3',
  "Introduce evidence for the other side.": 'introduce_evidence_for_the_other_side_34f902.mp3',
  "Introduce this with words that show someone else believes it, not you. If you know who makes this argument, name them.": 'introduce_this_with_words_that_show_someone_e_30e743.mp3',
  "Introduce your first piece of evidence to support your topic sentence. Use your own words to introduce the quote. Cite the quote\\'s text and line number.": 'introduce_your_first_piece_of_evidence_to_sup_2d7452.mp3',
  "Introduce your first piece of evidence.": 'introduce_your_first_piece_of_evidence_080551.mp3',
  "Introduce your first piece of evidence. Use your own words, include the quote, and cite the source.": 'introduce_your_first_piece_of_evidence_use_yo_4da92b.mp3',
  "Introduce your second piece of evidence.": 'introduce_your_second_piece_of_evidence_11514b.mp3',
  "Introduce your third piece of evidence.": 'introduce_your_third_piece_of_evidence_a03a7e.mp3',
  "Introduction Paragraph": 'introduction_paragraph_ffafa3.mp3',
  "Is everything in the quote and your explanation clear and easy to understand?": 'is_everything_in_the_quote_and_your_explanati_120844.mp3',
  "Is it a brief summary, not a whole new paragraph?": 'is_it_a_brief_summary_not_a_whole_new_paragra_7ad001.mp3',
  "Is it clear exactly what people are arguing about?": 'is_it_clear_exactly_what_people_are_arguing_a_d68863.mp3',
  "Is it clear how it supports your reason?": 'is_it_clear_how_it_supports_your_reason_8958d3.mp3',
  "Is it clear now why placeholder_reason? placeholder_restate~key~point~from~quote.": 'is_it_clear_now_why_placeholderreason_placeho_eab3a3.mp3',
  "Is it clear now why the experiences money buys can lead to happiness? It gives people the chance to make positive memories such as that trip to Disney or that fancy dinner that they would otherwise need to skip.": 'is_it_clear_now_why_the_experiences_money_buy_b8aef9.mp3',
  "Is it clear that this is the side you DISAGREE with?": 'is_it_clear_that_this_is_the_side_you_disagre_f1da83.mp3',
  "Is it clear that this is what the OTHER side believes?": 'is_it_clear_that_this_is_what_the_other_side_8b7bd0.mp3',
  "Is it clear you disagree?": 'is_it_clear_you_disagree_94641b.mp3',
  "Is it different from the first?": 'is_it_different_from_the_first_989003.mp3',
  "Is it obvious how you feel about the quote, from your response? For example, if the quote says something really bad, do your words match that energy?": 'is_it_obvious_how_you_feel_about_the_quote_fr_c6a2ed.mp3',
  "Is the analysis deep enough for someone else to understand your full thought process?": 'is_the_analysis_deep_enough_for_someone_else_19f268.mp3',
  "Is the background info relevant to your argument, with no important history missing?": 'is_the_background_info_relevant_to_your_argum_62e24d.mp3',
  "Is the background info relevant to your argument?": 'is_the_background_info_relevant_to_your_argum_e2ae35.mp3',
  "Is the citation accurate and in the right spot?": 'is_the_citation_accurate_and_in_the_right_spo_86f2fd.mp3',
  "Is the connection back to your thesis clear?": 'is_the_connection_back_to_your_thesis_clear_da5a3a.mp3',
  "Is the counterargument stated clearly?": 'is_the_counterargument_stated_clearly_8eb7ae.mp3',
  "Is the hook short and snappy, with no extra words?": 'is_the_hook_short_and_snappy_with_no_extra_wo_885717.mp3',
  "Is the move from the counterargument to your thesis smooth? (You can BRIEFLY rebut the argument first, but do not get too detailed in the introduction.)": 'is_the_move_from_the_counterargument_to_your_e78979.mp3',
  "Is the quote accurate?": 'is_the_quote_accurate_2c6b0c.mp3',
  "Is the quote as short as it can be without losing important details? (Use ... to replace any deleted words.)": 'is_the_quote_as_short_as_it_can_be_without_lo_39c6e6.mp3',
  "Is the quote integrated into your own sentence so that the whole thing flows smoothly?": 'is_the_quote_integrated_into_your_own_sentenc_4e8ec0.mp3',
  "Is the quote integrated smoothly?": 'is_the_quote_integrated_smoothly_9ba7da.mp3',
  "Is the quote short enough? (If it is long, cut some words and replace them with an ellipsis, or format it as a block quote.)": 'is_the_quote_short_enough_if_it_is_long_cut_s_a8f928.mp3',
  "Is the reason different from the first paragraph's reason?": 'is_the_reason_different_from_the_first_paragr_fe67a4.mp3',
  "Is the sentence free of extra details, such as quotes? (If not, split it up.)": 'is_the_sentence_free_of_extra_details_such_as_3c3e20.mp3',
  "Is the topic sentence clear and strong?": 'is_the_topic_sentence_clear_and_strong_3c1026.mp3',
  "Is there a clear transition word or phrase at the start, with a comma after it?": 'is_there_a_clear_transition_word_or_phrase_at_1fd62e.mp3',
  "Is there a strong closing thought that connects to your thesis?": 'is_there_a_strong_closing_thought_that_connec_ced0c9.mp3',
  "Is there a strong closing thought?": 'is_there_a_strong_closing_thought_bc92bd.mp3',
  "Is there a strong connection back to the main point?": 'is_there_a_strong_connection_back_to_the_main_0957ad.mp3',
  "Is there an appropriate ending transition word or phrase at the start with a comma after it?": 'is_there_an_appropriate_ending_transition_wor_360fb3.mp3',
  "Is this a different idea from the first piece of evidence?": 'is_this_a_different_idea_from_the_first_piece_097f6d.mp3',
  "Is this evidence clearly related to the reason in the topic sentence?": 'is_this_evidence_clearly_related_to_the_reaso_a01707.mp3',
  "Is this evidence different enough from the first, but still related to the reason?": 'is_this_evidence_different_enough_from_the_fi_d26aa0.mp3',
  "Is this evidence different from the first piece? Does it add something new even though they are connected?": 'is_this_evidence_different_from_the_first_pie_f78b83.mp3',
  "Is this evidence related to the topic sentence and the point of the paragraph?": 'is_this_evidence_related_to_the_topic_sentenc_d940b5.mp3',
  "Is this evidence strong?": 'is_this_evidence_strong_d5ee12.mp3',
  "Is this first sentence free of details like quotes? (If not, split it up.)": 'is_this_first_sentence_free_of_details_like_q_f83fbb.mp3',
  "Is this in the right spot WITHIN the paragraph? (Think about whether it would make more sense as the first or second quote.)": 'is_this_in_the_right_spot_within_the_paragrap_974e83.mp3',
  "Is this sentence free of details, like quotes? (If not, split it up.)": 'is_this_sentence_free_of_details_like_quotes_7144d7.mp3',
  "Is this the best quote to put first in the paragraph? (Think about whether to switch it with another quote and analysis section.)": 'is_this_the_best_quote_to_put_first_in_the_pa_cf20eb.mp3',
  "Is your citation correct and in the right spot?": 'is_your_citation_correct_and_in_the_right_spo_a9c1dc.mp3',
  "Is your citation correct?": 'is_your_citation_correct_cf224a.mp3',
  "Is your claim still strong and clear?": 'is_your_claim_still_strong_and_clear_1e62b1.mp3',
  "Is your evidence introduction different from the ones you already used?": 'is_your_evidence_introduction_different_from_017cd1.mp3',
  "Is your first reason stated clearly?": 'is_your_first_reason_stated_clearly_f13c91.mp3',
  "Is your hook interesting? Would it grab YOUR attention?": 'is_your_hook_interesting_would_it_grab_your_a_b64351.mp3',
  "Is your second reason stated clearly?": 'is_your_second_reason_stated_clearly_79eab9.mp3',
  "It is also clear that money can buy happiness due to the nation-wide contentedness we see in wealthier countries.": 'it_is_also_clear_that_money_can_buy_happiness_6e937c.mp3',
  "It is also clear that placeholder_claim due to placeholder_reason.": 'it_is_also_clear_that_placeholderclaim_due_to_4b3f00.mp3',
  "It is difficult to argue with facts such as this: “____” (line #).": 'it_is_difficult_to_argue_with_facts_such_as_t_26656c.mp3',
  "It is important to keep in mind that “______” (Source #, line #).": 'it_is_important_to_keep_in_mind_that_source_l_046d82.mp3',
  "It is often claimed by others that happiness satiates, or stops growing, once you have enough for your basic needs.": 'it_is_often_claimed_by_others_that_happiness_232096.mp3',
  "It is often claimed by others that placeholder_counterargument.": 'it_is_often_claimed_by_others_that_placeholde_659464.mp3',
  "It is time for our community to take GDP growth seriously so that all may enjoy a high quality of life.": 'it_is_time_for_our_community_to_take_gdp_grow_7140e8.mp3',
  "It is time for placeholder_group~of~people to take placeholder_topic seriously so that all may enjoy placeholder_big~important~idea.": 'it_is_time_for_placeholdergroupofpeople_to_ta_5357a6.mp3',
  "It is vital to remember that ___.": 'it_is_vital_to_remember_that_0391f3.mp3',
  "It is vital to remember that people need money for basics like food and shelter before they can focus on anything else.": 'it_is_vital_to_remember_that_people_need_mone_032a06.mp3',
  "It's not about ___, it's about ___.": 'its_not_about_its_about_32d6c1.mp3',
  "It's not about how much you make, it's about what you do with it.": 'its_not_about_how_much_you_make_its_about_wha_90e7ef.mp3',
  "Just as I asked at the beginning whether money could buy happiness, we can now see that, used wisely, it absolutely can.": 'just_as_i_asked_at_the_beginning_whether_mone_aeea64.mp3',
  "Just as ___, we can now see that ___.": 'just_as_we_can_now_see_that_a441af.mp3',
  "Keep only the words that prove your point. Replace the words you cut with an ellipsis (...).": 'keep_only_the_words_that_prove_your_point_rep_483446.mp3',
  "Keep the idea, but change the words. Swap key words for synonyms, or flip the order of the sentence.": 'keep_the_idea_but_change_the_words_swap_key_w_7e15c2.mp3',
  "Knock down this third point.": 'knock_down_this_third_point_e778e2.mp3',
  "Label your paragraphs. We've guessed the labels. Please fix any that are incorrect!": 'label_your_paragraphs_weve_guessed_the_labels_57c6ad.mp3',
  "Last but not least, financial stability makes it clear that money can indeed buy a version of happiness.": 'last_but_not_least_financial_stability_makes_7d6a50.mp3',
  "Last but not least, placeholder_reason makes it clear that placeholder_claim.": 'last_but_not_least_placeholderreason_makes_it_9b30fc.mp3',
  "Lastly,": 'lastly_b01848.mp3',
  "Let your opinion show. Pick words that match how strongly you feel about what the quote says.": 'let_your_opinion_show_pick_words_that_match_h_2cb1fe.mp3',
  "Let's check a few things before you start revising. That will help make sure the app can support you correctly, and it builds good habits for you.": 'lets_check_a_few_things_before_you_start_revi_c62453.mp3',
  "Let's start with a hook to grab your reader's attention. A good hook makes someone want to keep reading.": 'lets_start_with_a_hook_to_grab_your_readers_a_b32088.mp3',
  "Let's start your conclusion. First, pick a transition to wrap things up, then restate your thesis in a new way.": 'lets_start_your_conclusion_first_pick_a_trans_251947.mp3',
  "Let\\'s check your draft for words that are repeated too often.": 'lets_check_your_draft_for_words_that_are_repe_3aed01.mp3',
  "Likewise, as placeholder_someone puts it, \"______\" (Source #, line #).": 'likewise_as_placeholdersomeone_puts_it_source_d4ed32.mp3',
  "Likewise, placeholder_someone points out that \"______\" (Source #, line #).": 'likewise_placeholdersomeone_points_out_that_s_572834.mp3',
  "Look at your thesis statement and find the reason this paragraph is about. State that one reason clearly in a single, general sentence.": 'look_at_your_thesis_statement_and_find_the_re_0ee82c.mp3',
  "Look for the arrow. Do you need to add a transition after the arrow to help the yellow sentence connect to the sentence before it?": 'look_for_the_arrow_do_you_need_to_add_a_trans_15c227.mp3',
  "Looking back at ___, it is clear that ___.": 'looking_back_at_it_is_clear_that_798bcf.mp3',
  "Looking back at the question I opened with, it is clear that the link between financial security and happiness is undeniable.": 'looking_back_at_the_question_i_opened_with_it_c3c5b1.mp3',
  "Main thesis": 'main_thesis_bc6574.mp3',
  "May this be a warning to us all: if we do not placeholder_suggested~action, it is likely that placeholder_consequence~or~result.": 'may_this_be_a_warning_to_us_all_if_we_do_not_6943d7.mp3',
  "May this be a warning to us all: if we do not take financial stability seriously, it is likely that stress levels will continue to rise globally.": 'may_this_be_a_warning_to_us_all_if_we_do_not_5f34ad.mp3',
  "Measuring a country's GDP involves the following steps: totaling the value of all goods and services produced.": 'measuring_a_countrys_gdp_involves_the_followi_647daf.mp3',
  "Money can buy happiness because it reduces stress.": 'money_can_buy_happiness_because_it_reduces_st_64ad53.mp3',
  "Money helps. \"People with savings worry less\" (Source 2, line 3).": 'money_helps_people_with_savings_worry_less_so_b4f14a.mp3',
  "Money is a valuable tool for happiness since it removes the stress of poverty and pays for positive memories.": 'money_is_a_valuable_tool_for_happiness_since_f78a84.mp3',
  "Money is good since it helps your future.": 'money_is_good_since_it_helps_your_future_23330c.mp3',
  "Money matters deeply because it determines if a person has access to the basic needs of a healthy life.": 'money_matters_deeply_because_it_determines_if_1f4747.mp3',
  "Money pays for experiences that families remember.": 'money_pays_for_experiences_that_families_reme_af19cd.mp3',
  "More Evidence?": 'more_evidence_718ead.mp3',
  "More urgently, however, ___.": 'more_urgently_however_95008a.mp3',
  "More urgently, however, we must realize that not having enough money for basics is a much bigger problem than being judged.": 'more_urgently_however_we_must_realize_that_no_09e9ae.mp3',
  "Moreover,": 'moreover_b6a89c.mp3',
  "Moreover, Source # notes that \"______\" (line #).": 'moreover_source_notes_that_line_a32322.mp3',
  "Moreover, as evidenced by placeholder_evidence~type, \"______\" (Source #, line #).": 'moreover_as_evidenced_by_placeholderevidencet_817b3c.mp3',
  "Moreover, critics of this view often cite \"______\" (Source #, line #).": 'moreover_critics_of_this_view_often_cite_sour_baae00.mp3',
  "Moreover, for confirmation of this argument, \"____\" (Source #, line #).": 'moreover_for_confirmation_of_this_argument_so_2fe8c7.mp3',
  "Moreover, it allows families to spend more quality time together.": 'moreover_it_allows_families_to_spend_more_qua_996c42.mp3',
  "Moreover, placeholder_reason demonstrates that placeholder_claim.": 'moreover_placeholderreason_demonstrates_that_b2ab93.mp3',
  "Moreover, placeholder_someone asserts that \"______\" (Source #, line #).": 'moreover_placeholdersomeone_asserts_that_sour_74711e.mp3',
  "Moreover, placeholder_someone claims that \"______\" (Source #, line #).": 'moreover_placeholdersomeone_claims_that_sourc_09fc55.mp3',
  "Moreover, the difference in wealthier countries' happiness demonstrates that money can buy happiness.": 'moreover_the_difference_in_wealthier_countrie_3ea01b.mp3',
  "Moreover, this side also appeals to evidence such as \"______\" (Source #, line #).": 'moreover_this_side_also_appeals_to_evidence_s_4c1b0d.mp3',
  "Most importantly,": 'most_importantly_2af8bb.mp3',
  "Most predict that this will have a placeholder_positive~OR~negative impact on placeholder_group~of~people because ___.": 'most_predict_that_this_will_have_a_placeholde_c7c8ff.mp3',
  "Most predict that this will have a positive impact on everyone, from families to couples to single people, because good experiences make us happy.": 'most_predict_that_this_will_have_a_positive_i_d0c002.mp3',
  "Much like placeholder_someone said, here it is evident that ___.": 'much_like_placeholdersomeone_said_here_it_is_e4bc81.mp3',
  "Much like the author of Source 1 said, here it is evident that wealth leads to higher life satisfaction.": 'much_like_the_author_of_source_1_said_here_it_8ec300.mp3',
  "Name the debate itself in one general sentence. Use a word like \"debate,\" \"dispute,\" or \"controversial,\" and do not take a side yet.": 'name_the_debate_itself_in_one_general_sentenc_0647af.mp3',
  "Nearly 100% of people will never find true joy if they only focus on buying things.": 'nearly_100_of_people_will_never_find_true_joy_1a2581.mp3',
  "Nearly placeholder_number % of ___ will never ___.": 'nearly_placeholdernumber_of_will_never_7c93f3.mp3',
  "Nevertheless, the facts clearly show that placeholder_thesis~statement.": 'nevertheless_the_facts_clearly_show_that_plac_6d0523.mp3',
  "Nevertheless, the facts clearly show that true joy comes from quality time and personal character, not a high GDP.": 'nevertheless_the_facts_clearly_show_that_true_ae8e05.mp3',
  "Next,": 'next_f3e6c8.mp3',
  "Next, briefly summarize the main reasons from your body paragraphs. Just 1-3 sentences is enough.": 'next_briefly_summarize_the_main_reasons_from_97935c.mp3',
  "Not enough people are paying attention to how ((pick one: positive / negative)) this could be due to placeholder_consequence~or~result.": 'not_enough_people_are_paying_attention_to_how_693867.mp3',
  "Not enough people are paying attention to how positive the reduction in poverty could be for a child's confidence.": 'not_enough_people_are_paying_attention_to_how_3c8b9f.mp3',
  "Notice the title held by placeholder_someone. Their years of experience in ____ make them a highly credible source of information about placeholder_idea~from~quote.": 'notice_the_title_held_by_placeholdersomeone_t_300fff.mp3',
  "Notice the title held by the author. Their years of experience in social science make them a highly credible source of information about life ratings.": 'notice_the_title_held_by_the_author_their_yea_e7734e.mp3',
  "Notice the word choice here: 'moments' of happiness. This means money is most valuable when used to create experiences, not to accumulate things.": 'notice_the_word_choice_here_moments_of_happin_87e154.mp3',
  "Notice the word choice here: placeholder_word. This means ___.": 'notice_the_word_choice_here_placeholderword_t_249591.mp3',
  "Notice, however, that ___.": 'notice_however_that_1879d0.mp3',
  "Notice, however, that this source does not account for the many ways financial security actually reduces stress on families.": 'notice_however_that_this_source_does_not_acco_fb5dde.mp3',
  "Now, explain why this point is wrong or weak (rebuttal).": 'now_explain_why_this_point_is_wrong_or_weak_r_4e1ce7.mp3',
  "Of course,": 'of_course_e0d5f8.mp3',
  "On a deeper level, this means that ___.": 'on_a_deeper_level_this_means_that_5b541e.mp3',
  "On a deeper level, this means that our society needs to rethink its relationship with work and wealth.": 'on_a_deeper_level_this_means_that_our_society_1ad262.mp3',
  "On the other hand,": 'on_the_other_hand_c1a023.mp3',
  "On the other hand, financial resources are what allow us to thrive.": 'on_the_other_hand_financial_resources_are_wha_d43dd1.mp3',
  "On top of this,": 'on_top_of_this_5d8f50.mp3',
  "One common stance is placeholder_counterclaim. Advocates of this argument point out that ___.": 'one_common_stance_is_placeholdercounterclaim_3c0a43.mp3',
  "One common stance is that money can't buy happiness. Advocates of this argument point out that family time is more valuable than any expensive gift.": 'one_common_stance_is_that_money_cant_buy_happ_7844db.mp3',
  "One compelling instance of a better life is being able to afford a safe home in a good neighborhood.": 'one_compelling_instance_of_a_better_life_is_b_913dc8.mp3',
  "One compelling instance of placeholder_detail is ____.": 'one_compelling_instance_of_placeholderdetail_2c4979.mp3',
  "One day, I realized that the toys I bought with my allowance didn't make me as happy as the time I spent at the beach.": 'one_day_i_realized_that_the_toys_i_bought_wit_8c22ec.mp3',
  "One day, I...": 'one_day_i_cb1436.mp3',
  "One interesting but ultimately (( pick one: false / weak / misleading )) point is that “____” (Source #, line #).": 'one_interesting_but_ultimately_pick_one_false_5fe071.mp3',
  "One reason money is helpful is that it provides the resources necessary for a higher quality of life.": 'one_reason_money_is_helpful_is_that_it_provid_2f16ef.mp3',
  "One reason money is helpful is that it reduces stress because \"people with savings worry less\" (Source 2, line 3).": 'one_reason_money_is_helpful_is_that_it_reduce_262319.mp3',
  "One reason money is helpful is that it reduces stress. For instance, \"people with savings worry less\" (Source 2, line 3).": 'one_reason_money_is_helpful_is_that_it_reduce_785df6.mp3',
  "One reason money is helpful is that it removes the stress of poverty.": 'one_reason_money_is_helpful_is_that_it_remove_eea7f3.mp3',
  "One reason placeholder_topic is ((pick one: harmful / helpful / useful / useless / necessary / unnecessary)) is ____.": 'one_reason_placeholdertopic_is_pick_one_harmf_5605a9.mp3',
  "One reason placeholder_topic is ((pick one: harmful / helpful / useless / useful / necessary / the right move / the wrong move)) is ____.": 'one_reason_placeholdertopic_is_pick_one_harmf_a7e07b.mp3',
  "One reason to believe money can buy happiness is that it provides the resources for a higher quality of life.": 'one_reason_to_believe_money_can_buy_happiness_9e3aa4.mp3',
  "One reason to believe placeholder_claim is that placeholder_reason.": 'one_reason_to_believe_placeholderclaim_is_tha_98cce6.mp3',
  "One reason wealth improves the lives of families is that it takes away daily worries.": 'one_reason_wealth_improves_the_lives_of_famil_d9ae75.mp3',
  "Open the source and compare your quote to it word by word. Fix any words or punctuation that changed. If you leave words out on purpose, mark the spot with an ellipsis (...).": 'open_the_source_and_compare_your_quote_to_it_98d58b.mp3',
  "Opponents might argue that \"______________\" (Source #, line #).": 'opponents_might_argue_that_source_line_60260b.mp3',
  "Outweighing that, though, is the fact that ___.": 'outweighing_that_though_is_the_fact_that_63e189.mp3',
  "Outweighing that, though, is the fact that money gives you the security to focus on your relationships without fear.": 'outweighing_that_though_is_the_fact_that_mone_906209.mp3',
  "Over time, ___.": 'over_time_c930ee.mp3',
  "Over time, researchers have found that while money helps at first, it doesn't solve every problem.": 'over_time_researchers_have_found_that_while_m_d3e980.mp3',
  "Paragraph Saved and Exported! Do you want to revise another paragraph in the essay?": 'paragraph_saved_and_exported_do_you_want_to_r_6857db.mp3',
  "Paste your body paragraph 1 below.": 'paste_your_body_paragraph_1_below_40cbfa.mp3',
  "Paste your body paragraph 2 below.": 'paste_your_body_paragraph_2_below_3cd2b1.mp3',
  "Paste your body paragraph 3 below.": 'paste_your_body_paragraph_3_below_f59481.mp3',
  "Paste your conclusion below.": 'paste_your_conclusion_below_f3ea23.mp3',
  "Paste your essay below. Make sure there are double spaces between your paragraphs!": 'paste_your_essay_below_make_sure_there_are_do_c6320f.mp3',
  "Paste your introduction below.": 'paste_your_introduction_below_8c9aa2.mp3',
  "Perfect. It's time for the most important sentence: your thesis statement. This is where you state your claim and your main reasons.": 'perfect_its_time_for_the_most_important_sente_0ec265.mp3',
  "Picture this: ___.": 'picture_this_54f691.mp3',
  "Picture this: a family sitting together, laughing, without worrying about a single bill.": 'picture_this_a_family_sitting_together_laughi_f46c76.mp3',
  "Placeholder_big~important~idea absolutely depends on this choice; after all, ___.": 'placeholderbigimportantidea_absolutely_depend_f9a21a.mp3',
  "Placeholder_idea~from~quote is simply not the case, because ___.": 'placeholderideafromquote_is_simply_not_the_ca_ec66ed.mp3',
  "Placeholder_topic is so important to placeholder_group~of~people because the debate does not end here in the battle for placeholder_big~important~idea.": 'placeholdertopic_is_so_important_to_placehold_3cbe61.mp3',
  "Placeholder_topic matters deeply because ___.": 'placeholdertopic_matters_deeply_because_c028b3.mp3',
  "Plan your body paragraphs. Add reasons and evidence for each one.": 'plan_your_body_paragraphs_add_reasons_and_evi_4f1af0.mp3',
  "Plus,": 'plus_86fdbd.mp3',
  "Plus, placeholder_someone cites the fact that \"______\" (Source #, line #).": 'plus_placeholdersomeone_cites_the_fact_that_s_8bd33c.mp3',
  "Plus, placeholder_someone contends that \"______\" (Source #, line #).": 'plus_placeholdersomeone_contends_that_source_a76d81.mp3',
  "Plus, some might disagree, pointing to \"______\" (Source #, line #).": 'plus_some_might_disagree_pointing_to_source_l_a6ee78.mp3',
  "Provide some necessary background information. What does your reader need to know to understand what your essay will be about?": 'provide_some_necessary_background_information_f63010.mp3',
  "Providing for a family's basic needs is just as important as building a strong foundation for a house.": 'providing_for_a_familys_basic_needs_is_just_a_caced7.mp3',
  "Put the citation in parentheses right after the closing quotation mark. The period goes after the parentheses, not inside the quote. Example: \"...\" (Source 1, line 11).": 'put_the_citation_in_parentheses_right_after_t_15cc6a.mp3',
  "Reason R is the main reason why Claim C is true.": 'reason_r_is_the_main_reason_why_claim_c_is_tr_b2f43c.mp3',
  "Rebut Evidence #3": 'rebut_evidence_3_d46891.mp3',
  "Rebuttal": 'rebuttal_953c0c.mp3',
  "Rebuttal #1": 'rebuttal_1_c8b57e.mp3',
  "Rebuttal #2": 'rebuttal_2_b92b29.mp3',
  "Recently, controversy has sprung up about placeholder_topic.": 'recently_controversy_has_sprung_up_about_plac_7d3c0f.mp3',
  "Recently, controversy has sprung up about the way children of wealthy families are treated.": 'recently_controversy_has_sprung_up_about_the_74a178.mp3',
  "Recently, everyone is asking if money truly buys happiness or if it simply creates new problems for families.": 'recently_everyone_is_asking_if_money_truly_bu_d67411.mp3',
  "Recently, everyone is asking if placeholder_claim or placeholder_counterclaim.": 'recently_everyone_is_asking_if_placeholdercla_925e30.mp3',
  "Related Counterargument": 'related_counterargument_b855f8.mp3',
  "Remember when I asked ___? Now the answer is clear: ___.": 'remember_when_i_asked_now_the_answer_is_clear_bc9982.mp3',
  "Remember when I asked whether a paycheck could buy a smile? Now the answer is clear: with the right priorities, it can.": 'remember_when_i_asked_whether_a_paycheck_coul_c0df55.mp3',
  "Reread the highlighted part of your draft. Rewrite it so that your answer to this question becomes yes.": 'reread_the_highlighted_part_of_your_draft_rew_460b7c.mp3',
  "Reread your topic sentence, then the quote. If the quote does not clearly prove the reason, choose a stronger quote from your sources, or introduce it in a way that shows the link.": 'reread_your_topic_sentence_then_the_quote_if_ba2cbb.mp3',
  "Restate Main Points": 'restate_main_points_ce1e90.mp3',
  "Restate Your Claim": 'restate_your_claim_9a54d0.mp3',
  "Restate your claim with confidence, in new words. Start with a conclusion transition.": 'restate_your_claim_with_confidence_in_new_wor_7fb00e.mp3',
  "Revise how you introduce the counterargument.": 'revise_how_you_introduce_the_counterargument_166f76.mp3',
  "Revise how you sum up the debate.": 'revise_how_you_sum_up_the_debate_45df14.mp3',
  "Revise your analysis.": 'revise_your_analysis_07a2db.mp3',
  "Revise your background information.": 'revise_your_background_information_d05776.mp3',
  "Revise your concluding sentence.": 'revise_your_concluding_sentence_0b2a2e.mp3',
  "Revise your counterargument.": 'revise_your_counterargument_efe87e.mp3',
  "Revise your first counter-evidence.": 'revise_your_first_counterevidence_9a1bd9.mp3',
  "Revise your first piece of evidence.": 'revise_your_first_piece_of_evidence_b4d608.mp3',
  "Revise your first rebuttal.": 'revise_your_first_rebuttal_897bcd.mp3',
  "Revise your hook sentence.": 'revise_your_hook_sentence_6d7d01.mp3',
  "Revise your rebuttal.": 'revise_your_rebuttal_be81ba.mp3',
  "Revise your second analysis.": 'revise_your_second_analysis_742e45.mp3',
  "Revise your second counter-evidence.": 'revise_your_second_counterevidence_d61124.mp3',
  "Revise your second piece of evidence.": 'revise_your_second_piece_of_evidence_8030e7.mp3',
  "Revise your second rebuttal.": 'revise_your_second_rebuttal_7cc9b2.mp3',
  "Revise your thesis statement.": 'revise_your_thesis_statement_43d713.mp3',
  "Revise your third analysis.": 'revise_your_third_analysis_91fb06.mp3',
  "Revise your third piece of evidence.": 'revise_your_third_piece_of_evidence_aafea6.mp3',
  "Revise your topic sentence.": 'revise_your_topic_sentence_1e814e.mp3',
  "Right away, the result will be less stress, and as time goes on, the effect will improve because everyday decisions stop feeling like emergencies.": 'right_away_the_result_will_be_less_stress_and_7b8ba6.mp3',
  "Right away, the result will be placeholder_consequence~or~result, and as time goes on, the effect will ((pick one: increase / decrease / worsen / escalate / improve)) because ___.": 'right_away_the_result_will_be_placeholdercons_6e4469.mp3',
  "Saved Essays. Choose an existing draft or create a new one.": 'saved_essays_choose_an_existing_draft_or_crea_b1edb3.mp3',
  "Saved Outlines. Use these to help you draft your essay.": 'saved_outlines_use_these_to_help_you_draft_yo_8a4b16.mp3',
  "Say something new about this evidence. Try a different kind of analysis than you used for your other quote.": 'say_something_new_about_this_evidence_try_a_d_b12952.mp3',
  "Secondly,": 'secondly_9e715f.mp3',
  "Seeing this evidence side by side, one must conclude ____.": 'seeing_this_evidence_side_by_side_one_must_co_cb385c.mp3',
  "Seeing this evidence side by side, one must conclude that while money helps, relationships matter just as much.": 'seeing_this_evidence_side_by_side_one_must_co_12ae7b.mp3',
  "Shocking though it may seem, placeholder_number % of people ___.": 'shocking_though_it_may_seem_placeholdernumber_de7b13.mp3',
  "Shocking though it may seem, research shows that happiness levels stop increasing once a person makes $75,000 a year.": 'shocking_though_it_may_seem_research_shows_th_7951dd.mp3',
  "Similar to placeholder_other~idea, this suggests that placeholder_similar_idea.": 'similar_to_placeholderotheridea_this_suggests_e879aa.mp3',
  "Similar to the finding in Source 1 that life satisfaction rises with income, this suggests that spending money wisely really can lead to greater happiness.": 'similar_to_the_finding_in_source_1_that_life_28b642.mp3',
  "Simply put,": 'simply_put_5def79.mp3',
  "Simply put, it makes it easier to achieve the things that lead to a good life.": 'simply_put_it_makes_it_easier_to_achieve_the_15dfa7.mp3',
  "So the next time you think about ___, remember to placeholder_suggested~action instead.": 'so_the_next_time_you_think_about_remember_to_e6b531.mp3',
  "So the next time you think about a high-paying job, remember to value your free time instead.": 'so_the_next_time_you_think_about_a_highpaying_dad166.mp3',
  "So what? Did you explain why this matters?": 'so_what_did_you_explain_why_this_matters_93b403.mp3',
  "So what? Did you explain why this specific detail matters?": 'so_what_did_you_explain_why_this_specific_det_0ddb49.mp3',
  "So what? Did you explain why this specific evidence matters?": 'so_what_did_you_explain_why_this_specific_evi_8665af.mp3',
  "So what? Well, if people are happier, they are more likely to be kind and productive citizens.": 'so_what_well_if_people_are_happier_they_are_m_228ea6.mp3',
  "So what? Well, placeholder_why~it~matters.": 'so_what_well_placeholderwhyitmatters_b19918.mp3',
  "Solving this question will be the first step to securing life satisfaction once and for all.": 'solving_this_question_will_be_the_first_step_aee24b.mp3',
  "Solving this question will be the first step to securing placeholder_big~important~idea once and for all.": 'solving_this_question_will_be_the_first_step_080e01.mp3',
  "Some insist money is not the key to life, based on reasons like the stress that comes with maintaining a high-paying job.": 'some_insist_money_is_not_the_key_to_life_base_aa0822.mp3',
  "Some insist placeholder_counterclaim, based on reasons like ___.": 'some_insist_placeholdercounterclaim_based_on_c74371.mp3',
  "Some might disagree, pointing out that \"______________\" (Source #, line #).": 'some_might_disagree_pointing_out_that_source_f7a8bc.mp3',
  "Some people are swayed by evidence such as this: “______” (Source #, line #).": 'some_people_are_swayed_by_evidence_such_as_th_985610.mp3',
  "Some people argue that money doesn't make your family happy because you have to give them time.": 'some_people_argue_that_money_doesnt_make_your_ac631b.mp3',
  "Some people argue that placeholder_counterargument.": 'some_people_argue_that_placeholdercounterargu_7ce60f.mp3',
  "Something can be obvious to us but not to others. Did you spell out everything the reader needs, like why something is good or bad?": 'something_can_be_obvious_to_us_but_not_to_oth_c06fb6.mp3',
  "Sorry, that's not it! Try again!": 'sorry_thats_not_it_try_again_80bd1b.mp3',
  "Source # introduces the idea that \"______\" (line #).": 'source_introduces_the_idea_that_line_c2957a.mp3',
  "Spaces": 'spaces_2e2aa7.mp3',
  "Specifically introduce the side you're going to argue against. What is their main claim?": 'specifically_introduce_the_side_youre_going_t_34187e.mp3',
  "Specifically,": 'specifically_5ae66c.mp3',
  "Specifically, taking a family vacation creates memories that last forever.": 'specifically_taking_a_family_vacation_creates_cd7470.mp3',
  "Spending money on experiences has been tried before, and it worked because the vacations gave families memories that lasted for years.": 'spending_money_on_experiences_has_been_tried_ba882e.mp3',
  "Start by stating the opposing view — the side you are NOT on.": 'start_by_stating_the_opposing_view_the_side_y_d17586.mp3',
  "Start by stating the opposing view, meaning the side you are NOT on.": 'start_by_stating_the_opposing_view_meaning_th_4845de.mp3',
  "Start with a hook that grabs your reader's attention.": 'start_with_a_hook_that_grabs_your_readers_att_6b8ede.mp3',
  "Start with a topic sentence for your first reason.": 'start_with_a_topic_sentence_for_your_first_re_293267.mp3',
  "Start with a topic sentence for your second reason.": 'start_with_a_topic_sentence_for_your_second_r_6a986c.mp3',
  "Start with a topic sentence for your third reason.": 'start_with_a_topic_sentence_for_your_third_re_4e6418.mp3',
  "Start with a topic sentence. State the first reason for your argument.": 'start_with_a_topic_sentence_state_the_first_r_0f4376.mp3',
  "Start with a topic sentence. State your second reason.": 'start_with_a_topic_sentence_state_your_second_e1307b.mp3',
  "Start with a topic sentence. This should state the main reason this paragraph will cover.": 'start_with_a_topic_sentence_this_should_state_c239d3.mp3',
  "Start with a transition, then restate your topic sentence in new words.": 'start_with_a_transition_then_restate_your_top_a025d1.mp3',
  "Start your conclusion by restating your thesis in new words.": 'start_your_conclusion_by_restating_your_thesi_0e3262.mp3',
  "Start your rebuttal with words that leave no doubt about which side you are on.": 'start_your_rebuttal_with_words_that_leave_no_01abcb.mp3',
  "State Your Thesis": 'state_your_thesis_d54ee4.mp3',
  "State the other side the way they would say it themselves. Then use an introduction that shows it is their view, not yours.": 'state_the_other_side_the_way_they_would_say_i_7c1afa.mp3',
  "State what the other side believes in one sentence. Keep it short, because the details belong in your body paragraphs.": 'state_what_the_other_side_believes_in_one_sen_9460ae.mp3',
  "Step 1: Placement. Quotation marks go right at the start of the copied words and right at the end. Don't leave space after the first quotation mark or before the last one.": 'step_1_placement_quotation_marks_go_right_at_30c64d.mp3',
  "Step 2: Boundaries. Make sure you don't put your own words inside the quotation marks. And, don't leave any of the source's words outside of the quotation marks.": 'step_2_boundaries_make_sure_you_dont_put_your_d47175.mp3',
  "Step 3: Citations. A citation states where the quote came from. Add the source number and line number or numbers. It can be part of your sentence OR it can go at the end in parentheses. Only use parentheses if the info is coming at the end of the sentence, like a side note.": 'step_3_citations_a_citation_states_where_the_c0b757.mp3',
  "Step 4: Rephrasing. It is also a great idea to cite a source if you did NOT copy out an idea word for word, but you put it in your own words. You can still give them credit for the idea by adding (Source #, line #) at the end of your rephrased sentence.": 'step_4_rephrasing_it_is_also_a_great_idea_to_82dd22.mp3',
  "Sum up each body paragraph in one short sentence. Leave out the quotes and details.": 'sum_up_each_body_paragraph_in_one_short_sente_885c4d.mp3',
  "Sum up the debate": 'sum_up_the_debate_3ad8f7.mp3',
  "Taking all evidence into consideration, money can buy happiness because it provides the security needed for a better life and allows people to pay for meaningful experiences.": 'taking_all_evidence_into_consideration_money_1940b9.mp3',
  "Taking all evidence into consideration, placeholder_thesis~statement.": 'taking_all_evidence_into_consideration_placeh_82bb7f.mp3',
  "Talk back to this exact quote. Say what is wrong or weak about it, and bring in a fact or a new idea instead of only repeating your claim.": 'talk_back_to_this_exact_quote_say_what_is_wro_d0b780.mp3',
  "That idea is wonderful because ___.": 'that_idea_is_wonderful_because_d4cb94.mp3',
  "That idea is wonderful because it means that everyday life could feel calm and safe for millions of people.": 'that_idea_is_wonderful_because_it_means_that_8bfafb.mp3',
  "That is a reasonable claim, but it is ((pick one: not actually true / not completely true / not a strong enough point)) because ___.": 'that_is_a_reasonable_claim_but_it_is_pick_one_cf14fc.mp3',
  "That is a reasonable claim, but it is not a strong enough point because the fear of being stereotyped is minor compared with the security of knowing a family's needs are met.": 'that_is_a_reasonable_claim_but_it_is_not_a_st_04b9b7.mp3',
  "That is plainly incorrect; the truth is that ___.": 'that_is_plainly_incorrect_the_truth_is_that_50c439.mp3',
  "That is plainly incorrect; the truth is that having money actually gives parents the choice to work less and spend more quality time with their children.": 'that_is_plainly_incorrect_the_truth_is_that_h_26a93b.mp3',
  "That is wrong because money buys happiness.": 'that_is_wrong_because_money_buys_happiness_45c344.mp3',
  "That is,": 'that_is_314bde.mp3',
  "That is, it removes the obstacles that often cause people to feel miserable.": 'that_is_it_removes_the_obstacles_that_often_c_8ff376.mp3',
  "That may be true for the very rich, but it overlooks the fact that most families gain time together once the bills are paid.": 'that_may_be_true_for_the_very_rich_but_it_ove_f15410.mp3',
  "That may be true, but it is a minor point compared with ___.": 'that_may_be_true_but_it_is_a_minor_point_comp_fa4c57.mp3',
  "That may be true, but the fear of being stereotyped is a minor point compared with the security of knowing a family's needs are met.": 'that_may_be_true_but_the_fear_of_being_stereo_de4eb0.mp3',
  "The Bridge": 'the_bridge_18a8d3.mp3',
  "The acronym GDP stands for Gross Domestic Product, meaning the total value of everything a country produces.": 'the_acronym_gdp_stands_for_gross_domestic_pro_31bb5c.mp3',
  "The acronym ___ stands for ___, meaning ___.": 'the_acronym_stands_for_meaning_94a979.mp3',
  "The answer is obvious: money buys happiness because it allows us to afford the things that make life easier.": 'the_answer_is_obvious_money_buys_happiness_be_de19c0.mp3',
  "The answer is obvious: placeholder_claim because ___.": 'the_answer_is_obvious_placeholderclaim_becaus_1860c2.mp3',
  "The argument above, that money can buy happiness, is just a starting point: our society should also work to ensure everyone has enough to thrive.": 'the_argument_above_that_money_can_buy_happine_ff0f7f.mp3',
  "The argument above, that placeholder_claim, is just a starting point: placeholder_group~of~people should also work to ___.": 'the_argument_above_that_placeholderclaim_is_j_684145.mp3',
  "The author contradicts themselves here: they say memories are important, but then they argue against the money needed to make them.": 'the_author_contradicts_themselves_here_they_s_0199e0.mp3',
  "The author of Source # asserts that “__” (line #).": 'the_author_of_source_asserts_that_line_79e82f.mp3',
  "The bridge section connects your hook to your thesis statement. It often has 3 parts:\\n\\n• background info on the essay topic\\n• sum up the debate people have been having\\n• introduce the counterargument (the side you will argue against)\\n\\nThey don't have to go in that order.\\n\\nTo get ideas, click the part you will start with.": 'the_bridge_section_connects_your_hook_to_your_d5ad0f.mp3',
  "The bridge section connects your hook to your thesis statement. It often includes background info (so the reader knows what you are talking about), a summary of the debate people have been having, and an introduction to the counterargument (the side you will argue against). Those parts can go in different orders.\\n\\nTo get ideas, click the part you will start with.": 'the_bridge_section_connects_your_hook_to_your_dabd40.mp3',
  "The definition of money in this debate is physical wealth used to buy goods and services.": 'the_definition_of_money_in_this_debate_is_phy_73480a.mp3',
  "The definition of placeholder_topic is ___.": 'the_definition_of_placeholdertopic_is_1e7c2b.mp3',
  "The end result ((pick one: was / is / will be)) that placeholder_consequence~or~result.": 'the_end_result_pick_one_was_is_will_be_that_p_ff09d1.mp3',
  "The end result will be that people will rate their lives as much higher than before.": 'the_end_result_will_be_that_people_will_rate_5bf800.mp3',
  "The first time I saw a 'rich kid' being stereotyped, I realized that money comes with its own set of problems.": 'the_first_time_i_saw_a_rich_kid_being_stereot_238cd2.mp3',
  "The first time I...": 'the_first_time_i_84260a.mp3',
  "The history of ____ is relevant here because ____.": 'the_history_of_is_relevant_here_because_aae090.mp3',
  "The history of global wealth is relevant here because it shows that as countries get richer, their citizens generally rate their lives higher.": 'the_history_of_global_wealth_is_relevant_here_0fc954.mp3',
  "The history of placeholder_topic includes ___.": 'the_history_of_placeholdertopic_includes_aeb1b8.mp3',
  "The history of this debate includes various studies on how wealth affects the satisfaction of its citizens.": 'the_history_of_this_debate_includes_various_s_40c433.mp3',
  "The idea that happiness stops at $75,000 is simply not the case, because newer research in Source 1 shows that life ratings keep going up.": 'the_idea_that_happiness_stops_at_75000_is_sim_91af8a.mp3',
  "The idea that money can buy happiness also holds true due to the statistics about how happy wealthy countries are.": 'the_idea_that_money_can_buy_happiness_also_ho_3d19eb.mp3',
  "The idea that placeholder_claim also holds true due to placeholder_reason.": 'the_idea_that_placeholderclaim_also_holds_tru_9f59cd.mp3',
  "The impact on children will be especially significant, considering that growing up in a financially stable household gives them fewer stressors and better access to education, healthcare, and opportunity.": 'the_impact_on_children_will_be_especially_sig_5d100f.mp3',
  "The impact on placeholder_group~of~people will be especially significant, considering that ___.": 'the_impact_on_placeholdergroupofpeople_will_b_9bbb4d.mp3',
  "The increase of happiness that goes along with national wealth is upsetting because where you are born is based on luck, but even in poorer countries, people can still make financial choices that increase their joy.": 'the_increase_of_happiness_that_goes_along_wit_424595.mp3',
  "The most significant reason for having money is the ability to pay for experiences that create lasting memories.": 'the_most_significant_reason_for_having_money_ca0a78.mp3',
  "The most significant reason for placeholder_topic is placeholder_reason.": 'the_most_significant_reason_for_placeholderto_7eebcb.mp3',
  "The most significant reason why money is helpful involves the ability to pay for experiences that create lasting memories.": 'the_most_significant_reason_why_money_is_help_cbf072.mp3',
  "The most significant reason why placeholder_topic is ((pick one: harmful / helpful / useful / useless / necessary / unnecessary)) involves ____.": 'the_most_significant_reason_why_placeholderto_e38186.mp3',
  "The next steps are simple but not easy: ((pick one: we / you / everyone)) must placeholder_suggested~action to make sure that ___.": 'the_next_steps_are_simple_but_not_easy_pick_o_f6ff43.mp3',
  "The next steps are simple but not easy: everyone must focus on building stability to make sure that their families are safe.": 'the_next_steps_are_simple_but_not_easy_everyo_57c21d.mp3',
  "The next time someone says money cannot buy happiness, ask them what peace of mind is worth.": 'the_next_time_someone_says_money_cannot_buy_h_bb51b5.mp3',
  "The opposing view suggests that placeholder_counterargument.": 'the_opposing_view_suggests_that_placeholderco_4ffdce.mp3',
  "The opposing view suggests that wealth creates a 'rich kid' stereotype that can be harmful to children.": 'the_opposing_view_suggests_that_wealth_create_8adfad.mp3',
  "The opposition might respond, “______” (Source #, line #).": 'the_opposition_might_respond_source_line_912103.mp3',
  "The organization ___ is full of experts on placeholder_topic, so they likely know what they are talking about when they say placeholder_idea~from~quote.": 'the_organization_is_full_of_experts_on_placeh_baff49.mp3',
  "The organization that studied the $75,000 limit is full of experts on psychology, so they likely know what they are talking about when they say that income stops improving happiness at a certain point.": 'the_organization_that_studied_the_75000_limit_c7ffc5.mp3',
  "The point may appear plausible, but in fact ___.": 'the_point_may_appear_plausible_but_in_fact_d28adb.mp3',
  "The point may appear plausible, but in fact, most wealthy people use their money to buy experiences that bring their families closer together.": 'the_point_may_appear_plausible_but_in_fact_mo_55cba5.mp3',
  "The same ___ that opened this essay now has a clear answer: ___.": 'the_same_that_opened_this_essay_now_has_a_cle_f2fee7.mp3',
  "The same question that opened this essay now has a clear answer: money, when used for security and experience, does buy happiness.": 'the_same_question_that_opened_this_essay_now_8d676c.mp3',
  "There are those who feel money is the root of all evil because it causes people to be judged.": 'there_are_those_who_feel_money_is_the_root_of_c1ff1c.mp3',
  "There are those who feel money is the root of all evil because it causes people to be stereotyped or judged.": 'there_are_those_who_feel_money_is_the_root_of_d0db85.mp3',
  "There are those who feel placeholder_counterclaim because ___.": 'there_are_those_who_feel_placeholdercountercl_d64a8e.mp3',
  "There has been an ongoing debate about whether a salary of $75,000 is the 'tipping point' for emotional well-being.": 'there_has_been_an_ongoing_debate_about_whethe_c22644.mp3',
  "There has been an ongoing debate about whether money can truly buy happiness.": 'there_has_been_an_ongoing_debate_about_whethe_c770bd.mp3',
  "There has been an ongoing debate about whether placeholder_claim.": 'there_has_been_an_ongoing_debate_about_whethe_549bda.mp3',
  "Therefore,": 'therefore_4612f9.mp3',
  "Therefore, ...": 'therefore_b6b8a0.mp3',
  "Therefore, a stable income is vital for enjoying a rich life.": 'therefore_a_stable_income_is_vital_for_enjoyi_b6849b.mp3',
  "Therefore, it is clear that ___.": 'therefore_it_is_clear_that_9ca2ce.mp3',
  "Therefore, it is clear that money is a tool for building a better life.": 'therefore_it_is_clear_that_money_is_a_tool_fo_2b7645.mp3',
  "Therefore, it is clear that money is a tool, not the final goal.": 'therefore_it_is_clear_that_money_is_a_tool_no_e22e99.mp3',
  "Therefore, wealth remains a key factor in improving our quality of life.": 'therefore_wealth_remains_a_key_factor_in_impr_d9e5df.mp3',
  "These two pieces of the puzzle indicate ___ because ____.": 'these_two_pieces_of_the_puzzle_indicate_becau_74904a.mp3',
  "These two pieces of the puzzle indicate that money helps because it solves the physical problems of poverty.": 'these_two_pieces_of_the_puzzle_indicate_that_1e92b3.mp3',
  "Think of it like this: ____.": 'think_of_it_like_this_e2fc15.mp3',
  "Think of it like this: money is vanilla extract—a key ingredient, but not tasty unless you mix it with other ingredients; like a cake with vanilla, a family experience can't happen without money, but it is much better than money by itself..": 'think_of_it_like_this_money_is_vanilla_extrac_34b85c.mp3',
  "Third, because of placeholder_reason, placeholder_claim.": 'third_because_of_placeholderreason_placeholde_806db0.mp3',
  "Third, because of the opportunities it gives to young people in a family, money can buy happiness.": 'third_because_of_the_opportunities_it_gives_t_0b1996.mp3',
  "Thirdly,": 'thirdly_cd1a7f.mp3',
  "This argument overlooks the fact that ___.": 'this_argument_overlooks_the_fact_that_05377a.mp3',
  "This argument overlooks the fact that having more money gives parents the option to work less and spend more time with their children.": 'this_argument_overlooks_the_fact_that_having_2d845f.mp3',
  "This belief rests on the incorrect assumption that ___, when really, ___.": 'this_belief_rests_on_the_incorrect_assumption_1d6750.mp3',
  "This belief rests on the incorrect assumption that money and time are opposites, when really, money buys you free time.": 'this_belief_rests_on_the_incorrect_assumption_026e18.mp3',
  "This detail is key to understanding why placeholder_claim must be true.": 'this_detail_is_key_to_understanding_why_place_ab44ea.mp3',
  "This detail is key to understanding why the argument that wealth supports happiness must be true.": 'this_detail_is_key_to_understanding_why_the_a_be904d.mp3',
  "This evidence confirms placeholder_claim — in fact, ___.": 'this_evidence_confirms_placeholderclaim_in_fa_d5eec9.mp3',
  "This evidence confirms that money improves happiness — in fact, it shows the relationship is measurable and significant.": 'this_evidence_confirms_that_money_improves_ha_081e86.mp3',
  "This fact is inspiring because it suggests that some people can escape poverty and be happy.": 'this_fact_is_inspiring_because_it_suggests_th_bd551f.mp3',
  "This fact is placeholder_emotion~being~caused because ___.": 'this_fact_is_placeholderemotionbeingcaused_be_1858c4.mp3',
  "This idea cannot be fully appreciated unless we also realize that ____.": 'this_idea_cannot_be_fully_appreciated_unless_e19a31.mp3',
  "This idea cannot be fully appreciated unless we also realize that poverty causes extreme stress.": 'this_idea_cannot_be_fully_appreciated_unless_f7d06e.mp3',
  "This is deeply troubling, because no family should have to choose between rent and food.": 'this_is_deeply_troubling_because_no_family_sh_f45534.mp3',
  "This is especially significant because ___.": 'this_is_especially_significant_because_b87416.mp3',
  "This is especially significant because it applies to people at every income level, not just the very poor.": 'this_is_especially_significant_because_it_app_5ebc87.mp3',
  "This is exactly the kind of evidence that proves placeholder_claim.": 'this_is_exactly_the_kind_of_evidence_that_pro_be4e72.mp3',
  "This is exactly the kind of evidence that proves that financial stability leads to a higher quality of life.": 'this_is_exactly_the_kind_of_evidence_that_pro_b460dd.mp3',
  "This is not an isolated debate. It is inextricably linked to conversations about placeholder_big~important~topic, because ___.": 'this_is_not_an_isolated_debate_it_is_inextric_ed531a.mp3',
  "This is not an isolated debate. It is inextricably linked to conversations about the global economy, because wealth determines opportunities.": 'this_is_not_an_isolated_debate_it_is_inextric_fba4ed.mp3',
  "This matters because less worry leaves people more energy for their family and friends.": 'this_matters_because_less_worry_leaves_people_0e9f25.mp3',
  "This quote says that people with savings worry less.": 'this_quote_says_that_people_with_savings_worr_53a77e.mp3',
  "This shows that ___.": 'this_shows_that_d0e0a8.mp3',
  "This shows that the way we spend money matters just as much as how much we have.": 'this_shows_that_the_way_we_spend_money_matter_f581fe.mp3',
  "This supports the claim that money can buy happiness because it shows that savings take away daily worry.": 'this_supports_the_claim_that_money_can_buy_ha_20335f.mp3',
  "This supports the claim that money leads to a better life because it shows that financial security directly improves daily wellbeing.": 'this_supports_the_claim_that_money_leads_to_a_536cee.mp3',
  "This supports the claim that placeholder_claim because ___.": 'this_supports_the_claim_that_placeholderclaim_c406bc.mp3',
  "This supports the claim that placeholder_claim because placeholder_restate~key~point~from~quote.": 'this_supports_the_claim_that_placeholderclaim_daafc5.mp3',
  "This will benefit everyone because a richer country can afford better hospitals and schools.": 'this_will_benefit_everyone_because_a_richer_c_9c3a05.mp3',
  "This will benefit placeholder_group~of~people because ___.": 'this_will_benefit_placeholdergroupofpeople_be_a904d9.mp3',
  "This will have consequences such as people working fewer hours to spend more time on hobbies.": 'this_will_have_consequences_such_as_people_wo_93182e.mp3',
  "This will have consequences such as placeholder_consequence~or~result.": 'this_will_have_consequences_such_as_placehold_409da7.mp3',
  "This will inevitably lead to a society where people prioritize travel and learning over buying things.": 'this_will_inevitably_lead_to_a_society_where_3baea2.mp3',
  "This will inevitably lead to placeholder_consequence~or~result.": 'this_will_inevitably_lead_to_placeholderconse_56d816.mp3',
  "Though this debate may appear trivial compared to other events in the world today, in fact it is just as important because ___.": 'though_this_debate_may_appear_trivial_compare_04ef44.mp3',
  "Though this debate may appear trivial compared to other events in the world today, in fact it is just as important because it determines how we raise the next generation.": 'though_this_debate_may_appear_trivial_compare_f8f77f.mp3',
  "Though this may seem like a small point, it is very important because ___.": 'though_this_may_seem_like_a_small_point_it_is_a44cc7.mp3',
  "Though this may seem like a small point, it is very important because a moment is not just a moment—it begins a memory that can be a source of lasting cheer.": 'though_this_may_seem_like_a_small_point_it_is_2c04bd.mp3',
  "Thus,": 'thus_bcd6a5.mp3',
  "Thus, families must prioritize saving to ensure their children's future.": 'thus_families_must_prioritize_saving_to_ensur_7e421c.mp3',
  "Thus, money is a valuable tool for happiness since it removes the stress of poverty and pays for positive memories.": 'thus_money_is_a_valuable_tool_for_happiness_s_f1f616.mp3',
  "Thus, placeholder_thesis~statement.": 'thus_placeholderthesisstatement_89dbcc.mp3',
  "Thus, the evidence proves that money can indeed buy happiness.": 'thus_the_evidence_proves_that_money_can_indee_66acc5.mp3',
  "To grasp how important this is, remember that happiness stops increasing around $75k. Together, these convey that there is a limit to how much money helps.": 'to_grasp_how_important_this_is_remember_that_5b6592.mp3',
  "To grasp how important this is, remember that placeholder_other~detail. Together, these convey ___.": 'to_grasp_how_important_this_is_remember_that_55fbd5.mp3',
  "To put it simply,": 'to_put_it_simply_2ca6fe.mp3',
  "To reiterate,": 'to_reiterate_95deaa.mp3',
  "To reiterate, ...": 'to_reiterate_c051db.mp3',
  "To reiterate, money is a vital resource for building a joyful life.": 'to_reiterate_money_is_a_vital_resource_for_bu_c862df.mp3',
  "To understand how placeholder_topic works, one must first recognize that ____.": 'to_understand_how_placeholdertopic_works_one_7ee80a.mp3',
  "To understand how the $75,000 limit works, one must first recognize that the limit might be different in different cities, but the general idea is that there is an average number that satisfies basic happiness needs.": 'to_understand_how_the_75000_limit_works_one_m_c44979.mp3',
  "To understand the importance of this, it is necessary to note that _____.": 'to_understand_the_importance_of_this_it_is_ne_8f80f7.mp3',
  "To understand the importance of this, it is necessary to note that a higher GDP usually means a country has better schools and hospitals.": 'to_understand_the_importance_of_this_it_is_ne_087205.mp3',
  "Topic Sentence": 'topic_sentence_92caca.mp3',
  "Try it out: cut the quote together with its explanation, and paste both in the new spot. Then reread the paragraph and fix the transitions so the new order still flows.": 'try_it_out_cut_the_quote_together_with_its_ex_f198f2.mp3',
  "Unintended side effects of having a high salary may include having less time to see your friends.": 'unintended_side_effects_of_having_a_high_sala_0b353b.mp3',
  "Unintended side effects of placeholder_idea~from~quote ((pick one: included / include / may include)) placeholder_consequence~or~result.": 'unintended_side_effects_of_placeholderideafro_425bfb.mp3',
  "Unless placeholder_group~of~people devote attention to this issue, it is inevitable that placeholder_consequence~or~result, hurting everyone.": 'unless_placeholdergroupofpeople_devote_attent_8b8763.mp3',
  "Unless society devotes attention to this issue, it is inevitable that poverty will continue to cause widespread unhappiness, hurting everyone.": 'unless_society_devotes_attention_to_this_issu_e85d16.mp3',
  "Unlike the suggestions of Source 2, the fact that money reduces stress indicates that being rich has significant quality-of-life benefits.": 'unlike_the_suggestions_of_source_2_the_fact_t_9d5ac2.mp3',
  "Unlike the suggestions of placeholder_someone, the fact that ___ indicates ___.": 'unlike_the_suggestions_of_placeholdersomeone_354526.mp3',
  "Use Easy Mode? Easy Mode gives you one simple sentence starter per step — no choices to make. It is designed for students who are writing this type of paragraph for the very first time, or who haven't written one in a long time and are not yet ready to make creative choices. If you have written this type of paragraph before and are ready to make your own choices, use Normal Mode instead.": 'use_easy_mode_easy_mode_gives_you_one_simple_b405d1.mp3',
  "Wait, is that true? The idea of placeholder_idea~from~quote is so shocking because ___.": 'wait_is_that_true_the_idea_of_placeholderidea_0d86aa.mp3',
  "Wait, is that true? The idea of satisfaction having no limit is so shocking because it contradicts what many people believe.": 'wait_is_that_true_the_idea_of_satisfaction_ha_f0514e.mp3',
  "What do I do? Look through the sentence starter ideas by clicking \\\"New Idea.\\\" Find a sentence starter you like. Copy it into the box, then fill in any blanks.": 'what_do_i_do_look_through_the_sentence_starte_c91778.mp3',
  "What does your draft include? Full essay, introduction, body paragraphs, or conclusion.": 'what_does_your_draft_include_full_essay_intro_b1d9fc.mp3',
  "What if the world cared about memories more than money?": 'what_if_the_world_cared_about_memories_more_t_17ce4a.mp3',
  "What if the world placeholder_did~something?": 'what_if_the_world_placeholderdidsomething_286e3e.mp3',
  "What is the topic of your essay?": 'what_is_the_topic_of_your_essay_de2bbe.mp3',
  "What is your thesis statement? This is the main point of your essay.": 'what_is_your_thesis_statement_this_is_the_mai_cb7519.mp3',
  "What placeholder_someone's argument overlooks is that ___.": 'what_placeholdersomeones_argument_overlooks_i_8500bd.mp3',
  "What the other side's argument overlooks is that money can be used to buy travel, which creates memories.": 'what_the_other_sides_argument_overlooks_is_th_60be42.mp3',
  "What will be next, if we make the wrong choice here? Perhaps nothing, but I fear placeholder_consequence~or~result.": 'what_will_be_next_if_we_make_the_wrong_choice_c21b40.mp3',
  "What will be next, if we make the wrong choice here? Perhaps nothing, but I fear we will lose the chance to build a truly satisfied world.": 'what_will_be_next_if_we_make_the_wrong_choice_e64453.mp3',
  "What would you like to do? Write a new paragraph, plan, or revise a draft.": 'what_would_you_like_to_do_write_a_new_paragra_3f5fe8.mp3',
  "When they hear placeholder_topic, most people think ___, but is that really true?": 'when_they_hear_placeholdertopic_most_people_t_51438a.mp3',
  "When they hear the word 'wealthy,' most people think of happiness, but is that really true?": 'when_they_hear_the_word_wealthy_most_people_t_51bffb.mp3',
  "When you pull info out of your brain, you help it stick. Try the question!": 'when_you_pull_info_out_of_your_brain_you_help_51e5db.mp3',
  "Where should we draw the line between ___ and ___?": 'where_should_we_draw_the_line_between_and_6cdf55.mp3',
  "Where should we draw the line between seeking financial security and being greedy?": 'where_should_we_draw_the_line_between_seeking_cbcd91.mp3',
  "Which paragraph are you writing?": 'which_paragraph_are_you_writing_c682f2.mp3',
  "Which paragraph would you like to revise?": 'which_paragraph_would_you_like_to_revise_145274.mp3',
  "While this position is popular, it is not supported by facts such as ___.": 'while_this_position_is_popular_it_is_not_supp_29c922.mp3',
  "While this position is popular, it is not supported by facts such as the rise in life satisfaction seen in Source 1.": 'while_this_position_is_popular_it_is_not_supp_c5c95c.mp3',
  "Why can't I copy-paste the sentence starters? You will learn and remember them better if you have to type them yourself. Actually, hand-writing them is even better for your memory, according to research!": 'why_cant_i_copypaste_the_sentence_starters_yo_72587e.mp3',
  "Why do other words look like this? You can click on those words to see what to replace them with. For example, you would replace \\\"Someone\\\" with an author's name or speaker's name.": 'why_do_other_words_look_like_this_you_can_cli_bb8660.mp3',
  "Why do some words look like this? You can click on those words to learn what they mean.": 'why_do_some_words_look_like_this_you_can_clic_9d7be7.mp3',
  "Will you add evidence for your side or for the counterargument next?": 'will_you_add_evidence_for_your_side_or_for_th_c54fbf.mp3',
  "Will you write a counterargument paragraph that brings up the other side and knock it down, or will you discuss a third reason?": 'will_you_write_a_counterargument_paragraph_th_9e00ee.mp3',
  "With all of this in mind, ...": 'with_all_of_this_in_mind_69db33.mp3',
  "With all of this in mind, it is clear that wealth and happiness are linked.": 'with_all_of_this_in_mind_it_is_clear_that_wea_09d8ce.mp3',
  "With all of this in mind, the benefits of wealth clearly outweigh the social concerns.": 'with_all_of_this_in_mind_the_benefits_of_weal_e58085.mp3',
  "Without this kind of evidence, one might question whether money truly affects wellbeing; but now that doubt disappears.": 'without_this_kind_of_evidence_one_might_quest_81de09.mp3',
  "Without this kind of evidence, one might question whether placeholder_claim; but now that doubt disappears.": 'without_this_kind_of_evidence_one_might_quest_8117ba.mp3',
  "Wouldn't it be nice if ___?": 'wouldnt_it_be_nice_if_5afe18.mp3',
  "Wouldn't it be nice if we spent our money on experiences instead of just stuff?": 'wouldnt_it_be_nice_if_we_spent_our_money_on_e_9522dc.mp3',
  "Wrap up by reinforcing YOUR own claim.": 'wrap_up_by_reinforcing_your_own_claim_0de2c6.mp3',
  "Wrap up by reinforcing your own claim.": 'wrap_up_by_reinforcing_your_own_claim_b44079.mp3',
  "Wrap up this paragraph in one sentence. Use an ending transition, restate your point in new words, and do not add new details.": 'wrap_up_this_paragraph_in_one_sentence_use_an_55d445.mp3',
  "Wrap up your paragraph. Restate your topic sentence in new words.": 'wrap_up_your_paragraph_restate_your_topic_sen_51e055.mp3',
  "Write sentence 1 of 2 that will analyze this evidence: explain why it matters and how it supports your reason.": 'write_sentence_1_of_2_that_will_analyze_this_ecba3f.mp3',
  "Write sentence 1 of 2 that will analyze this evidence: explain why this second piece of evidence matters.": 'write_sentence_1_of_2_that_will_analyze_this_288457.mp3',
  "Write sentence 1 of 2 that will rebut this evidence: look closely at what it really shows.": 'write_sentence_1_of_2_that_will_rebut_this_ev_ecb23a.mp3',
  "Write sentence 1 of 3 that will connect your hook to your thesis: background info.\\n\\nWhat does the reader need to know about your topic?": 'write_sentence_1_of_3_that_will_connect_your_cabdcd.mp3',
  "Write sentence 2 of 2 that will analyze this evidence: add a second thought to go deeper.": 'write_sentence_2_of_2_that_will_analyze_this_9d469f.mp3',
  "Write sentence 2 of 2 that will analyze this evidence: draw a conclusion.": 'write_sentence_2_of_2_that_will_analyze_this_737fe6.mp3',
  "Write sentence 2 of 2 that will rebut this evidence: explain why this second point is also wrong or weak.": 'write_sentence_2_of_2_that_will_rebut_this_ev_914cfb.mp3',
  "Write sentence 2 of 3 that will connect your hook to your thesis: sum up the debate.\\n\\nWhat are people arguing about?": 'write_sentence_2_of_3_that_will_connect_your_b9dfb9.mp3',
  "Write sentence 3 of 3 that will connect your hook to your thesis: introduce the counterargument.\\n\\nWhat does the other side think?": 'write_sentence_3_of_3_that_will_connect_your_70b8b2.mp3',
  "Yet money is a valuable tool for happiness since it removes the stress of poverty and pays for positive memories.": 'yet_money_is_a_valuable_tool_for_happiness_si_95e677.mp3',
  "Yet placeholder_thesis~statement.": 'yet_placeholderthesisstatement_9dc16c.mp3',
  "Yet, the contrary is true: experiences and relationships are what matter, while money is simply a secondary detail.": 'yet_the_contrary_is_true_experiences_and_rela_f393cc.mp3',
  "Yet, the contrary is true: placeholder_thesis~statement.": 'yet_the_contrary_is_true_placeholderthesissta_136cdb.mp3',
  "You already have a draft for this paragraph. Do you want to edit it or start a new draft?": 'you_already_have_a_draft_for_this_paragraph_d_ae53fa.mp3',
  "Your own words and the quote should read like one sentence. Read it out loud. If it sounds choppy, lead into the quote with a different starter.": 'your_own_words_and_the_quote_should_read_like_4a1474.mp3',
  "Your quote is now a block quote. Check two things. First, the words that introduce the quote should end with a colon. Second, the citation should come after the period at the end of the quote.": 'your_quote_is_now_a_block_quote_check_two_thi_09322b.mp3',
  "[bold][italic]Action Check[/italic][/bold]\\nInstead of an adjective phrase, use a verb phrase.\\n\\n[bold]Example:[/bold]\\n[color:blue]Original:[/color] The policy is [color:blue]very effective[/color].\\n[color:green]Revised:[/color] The policy [color:green]produces results[/color].": 'bolditalicaction_checkitalicboldninstead_of_a_4bf973.mp3',
  "[bold][italic]Compound Sentence[/italic][/bold]\\nConnect your point to a larger idea using a word like 'since' or 'due to'.\\n\\n[bold]Example:[/bold]\\n[color:blue]Original:[/color] Exercise is good.\\n[color:green]Revised:[/color] Exercise is good [color:green]since[/color] it helps your heart.": 'bolditaliccompound_sentenceitalicboldnconnect_53131d.mp3',
  "[bold][italic]Compound Sentence[/italic][/bold]\\nConnect your point to a larger idea using a word like 'since', 'as', or 'due to'.\\n\\n[bold]Example:[/bold]\\n[color:blue]Original:[/color] Exercise is good.\\n[color:green]Revised:[/color] Exercise is good [color:green]since[/color] it helps your heart.": 'bolditaliccompound_sentenceitalicboldnconnect_a1edea.mp3',
  "[bold][italic]Switch the Halves[/italic][/bold]\\nIf the point has two parts, swap their order.\\n\\n[bold]Example:[/bold]\\n[color:blue]Original:[/color] Claim C is true because of Reason R.\\n[color:green]Revised:[/color] Reason R is why Claim C is definitely true.": 'bolditalicswitch_the_halvesitalicboldnif_the_07338f.mp3',
  "[bold][italic]Switch the Halves[/italic][/bold]\\nIf your topic sentence has two parts (like your claim and your reason), swap their order.\\n\\n[bold]Example:[/bold]\\n[color:blue]Original:[/color] Claim C is true because of Reason R.\\n[color:green]Revised:[/color] Reason R is why Claim C is definitely true.": 'bolditalicswitch_the_halvesitalicboldnif_your_df255f.mp3',
  "[bold][italic]Use Synonyms[/italic][/bold]\\nReplace some important words from your paragraph with synonyms.\\nlink_thesaurus\\n\\n[bold]Example:[/bold]\\nInstead of saying [color:blue]beneficial[/color], you could say [color:green]valuable[/color] or [color:green]helpful[/color].": 'bolditalicuse_synonymsitalicboldnreplace_some_0ef93e.mp3',
  "[bold][italic]Use Synonyms[/italic][/bold]\\nReplace some words with synonyms.\\nlink_thesaurus\\n\\n[bold]Example:[/bold]\\nInstead of saying [color:blue]beneficial[/color], you could say [color:green]valuable[/color] or [color:green]helpful[/color].": 'bolditalicuse_synonymsitalicboldnreplace_some_ed7249.mp3',
  "___ does more harm than good.": 'does_more_harm_than_good_ad29df.mp3',
  "___ will never happen unless ___.": 'will_never_happen_unless_59cb25.mp3',
  "____ is just as bad as if placeholder_creative~comparison.": 'is_just_as_bad_as_if_placeholdercreativecompa_6045cb.mp3',
  "despite the objections, [your claim] remains the best path.": 'despite_the_objections_your_claim_remains_the_fe2e8b.mp3',
  "despite the objections, using money for experiences remains the best path.": 'despite_the_objections_using_money_for_experi_580e27.mp3',
  "it is clear that [your claim with at least 2 words replaced with others].": 'it_is_clear_that_your_claim_with_at_least_2_w_4ba59f.mp3',
  "it is clear that financial stability is essential for a joyful existence.": 'it_is_clear_that_financial_stability_is_essen_fd79d8.mp3',
  "placeholder_detail is just as important as placeholder_creative~comparison, since ___.": 'placeholderdetail_is_just_as_important_as_pla_06a071.mp3',
  "placeholder_detail matters because ___.": 'placeholderdetail_matters_because_f63b93.mp3',
  "placeholder_detail would be like placeholder_creative~comparison, because ___.": 'placeholderdetail_would_be_like_placeholdercr_c0d613.mp3',
  "placeholder_group~of~people will face positive outcomes, because ___.": 'placeholdergroupofpeople_will_face_positive_o_22f774.mp3',
  "placeholder_idea~from~quote has been tried before, and it ((pick one: worked / did not work)) because ___.": 'placeholderideafromquote_has_been_tried_befor_e7cb62.mp3',
  "placeholder_idea~from~quote is upsetting because ___, placeholder_pick~a~FANBOYS~word ___.": 'placeholderideafromquote_is_upsetting_because_5ff6c0.mp3',
  "placeholder_someone advocates for this: \"______\" (Source #, line #).": 'placeholdersomeone_advocates_for_this_source_88694f.mp3',
  "placeholder_someone cites the fact that \"______\" (Source #, line #).": 'placeholdersomeone_cites_the_fact_that_source_640f38.mp3',
  "placeholder_someone complains that \"______\" (Source #, line #).": 'placeholdersomeone_complains_that_source_line_5b26be.mp3',
  "placeholder_someone contradicts themselves here: ___ and ____ can’t both be true.": 'placeholdersomeone_contradicts_themselves_her_4758d3.mp3',
  "placeholder_someone endorses the idea that placeholder_claim because \"______\" (Source #, line #).": 'placeholdersomeone_endorses_the_idea_that_pla_c8f413.mp3',
  "placeholder_someone expresses concern that \"______\" (Source #, line #).": 'placeholdersomeone_expresses_concern_that_sou_217255.mp3',
  "placeholder_someone insists, “______” (Source #, line #).": 'placeholdersomeone_insists_source_line_5c400c.mp3',
  "placeholder_someone maintains that \"______\" (Source #, line #).": 'placeholdersomeone_maintains_that_source_line_b25e75.mp3',
  "placeholder_someone points out, \"______\" (Source #, line #).": 'placeholdersomeone_points_out_source_line_2b1b84.mp3',
  "placeholder_someone provides the following justification for the position that placeholder_claim: \"______\" (Source #, line #).": 'placeholdersomeone_provides_the_following_jus_c90975.mp3',
  "placeholder_someone reminds us that \"______\" (Source #, line #).": 'placeholdersomeone_reminds_us_that_source_lin_b68537.mp3',
  "placeholder_someone warns that \"______\" (Source #, line #).": 'placeholdersomeone_warns_that_source_line_09c0c4.mp3',
  "placeholder_someone worries that \"______\" (Source #, line #).": 'placeholdersomeone_worries_that_source_line_f3aa5c.mp3',
  "placeholder_topic involves the following steps: ____.": 'placeholdertopic_involves_the_following_steps_1795b6.mp3',
  "placeholder_topic means ___.": 'placeholdertopic_means_cc6ba4.mp3',
  "placeholder_word does not just mean ___; it also means ___.": 'placeholderword_does_not_just_mean_it_also_me_d595af.mp3',
  "these arguments cannot outweigh the strengths of those for [your claim].": 'these_arguments_cannot_outweigh_the_strengths_8d4df2.mp3',
  "these arguments cannot outweigh the strengths of those for spending money on positive memories.": 'these_arguments_cannot_outweigh_the_strengths_180e45.mp3',
  "we must [your claim].": 'we_must_your_claim_7c3eb3.mp3',
  "we must value wealth as a tool for security.": 'we_must_value_wealth_as_a_tool_for_security_d8f1cd.mp3',
};



let currentAudio: HTMLAudioElement | null = null;
let currentText: string | null = null;
let isPlaying = false;
let audioContext: AudioContext | null = null;
let sourceNode: AudioBufferSourceNode | null = null;
let currentSpeakId = 0;

type Listener = (isPlaying: boolean, text: string | null) => void;
const listeners = new Set<Listener>();

const notifyListeners = () => {
    listeners.forEach(l => l(isPlaying, currentText));
};

export const subscribe = (listener: Listener) => {
    listeners.add(listener);
    listener(isPlaying, currentText);
    return () => {
        listeners.delete(listener);
    };
};

const processTextForSpeech = (text: string) => {
    let processed = text.replace(/placeholder_[a-zA-Z0-9~._]*/g, "blank");
    processed = processed.replace(/_{2,}/g, " blank ");
    processed = processed.replace(/\((pick one:\s*(.+?))\)/gi, (match, p1, p2) => {
        return "pick one: " + p2.replace(/\//g, " or ");
    });
    processed = processed.replace(/➜/g, "");
    processed = processed.replace(/[\u2061-\u2064]/g, ""); // invisible formatting markers from the draft box
    processed = processed.replace(/\[bold\]|\[\/bold\]|\[italic\]|\[\/italic\]/gi, "");
    return processed;
};

// PCM Decoding Helpers
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

// DO add comment above each fix.
// Fixed: Added logic to stop browser speech synthesis when all speech is requested to stop and increment speakId to prevent late AI audio.
export const stopSpeech = (notify: boolean = true) => {
    const speakId = ++currentSpeakId;
    if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
    }
    if (sourceNode) {
        try { sourceNode.stop(); } catch (e) {}
        sourceNode = null;
    }
    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }
    isPlaying = false;
    currentText = null;
    if (notify) notifyListeners();
};

/**
 * Fallback to Gemini AI Text-to-Speech
 */
const speakWithAI = async (text: string, speakId: number) => {
    try {
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        if (!apiKey) throw new Error("VITE_GEMINI_API_KEY is not set");
        const ai = new GoogleGenAI({ apiKey });
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: `Say clearly: ${processTextForSpeech(text)}` }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' },
                    },
                },
            },
        });

        if (speakId !== currentSpeakId) return;

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) throw new Error("No audio data returned");

        if (!audioContext) {
            audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }

        const audioBuffer = await decodeAudioData(
            decodeBase64(base64Audio),
            audioContext,
            24000,
            1
        );

        if (speakId !== currentSpeakId) return;

        isPlaying = true;
        currentText = text;
        notifyListeners();

        sourceNode = audioContext.createBufferSource();
        sourceNode.buffer = audioBuffer;
        sourceNode.connect(audioContext.destination);
        sourceNode.onended = () => {
            if (speakId === currentSpeakId) {
                isPlaying = false;
                currentText = null;
                notifyListeners();
            }
        };
        sourceNode.start();
    } catch (error) {
        if (speakId === currentSpeakId) {
            console.warn("Gemini AI TTS failed, falling back to browser voice:", error);
            // Fall back to browser speech synthesis so students always hear something
            if (window.speechSynthesis) {
                isPlaying = true;
                currentText = text;
                notifyListeners();
                const utterance = new SpeechSynthesisUtterance(processTextForSpeech(text));
                utterance.onend = () => {
                    if (speakId === currentSpeakId) {
                        isPlaying = false;
                        currentText = null;
                        notifyListeners();
                    }
                };
                utterance.onerror = () => {
                    if (speakId === currentSpeakId) {
                        isPlaying = false;
                        currentText = null;
                        notifyListeners();
                    }
                };
                window.speechSynthesis.speak(utterance);
            } else {
                isPlaying = false;
                currentText = null;
                notifyListeners();
            }
        }
    }
};

/**
 * Main speak function. 
 * Checks for a pre-recorded file first. If missing, uses Gemini AI fallback.
 */
export const speak = async (text: string) => {
   // Stop current playback and grab a single new speakId in one step,
   // so rapid successive calls each get a unique id without double-incrementing.
   if (currentAudio) { currentAudio.pause(); currentAudio = null; }
   if (sourceNode) { try { sourceNode.stop(); } catch (e) {} sourceNode = null; }
   if (window.speechSynthesis) window.speechSynthesis.cancel();
   isPlaying = false;
   currentText = null;
   const speakId = ++currentSpeakId;

   if (!text || !text.trim()) {
       notifyListeners();
       return;
   }

   const filename = AUDIO_ASSETS[text.trim()];

   if (filename) {
       currentText = text;
       isPlaying = true;
       notifyListeners();

       currentAudio = new Audio(`/audio/${filename}`);
       
       currentAudio.onended = () => {
           if (speakId === currentSpeakId) {
               isPlaying = false;
               currentText = null;
               currentAudio = null;
               notifyListeners();
           }
       };
       
       currentAudio.onerror = () => {
           if (speakId === currentSpeakId) {
               console.warn(`Local file "/audio/${filename}" failed. Falling back to Gemini AI.`);
               speakWithAI(text, speakId);
           }
       };

       try {
           await currentAudio.play();
       } catch (err) {
           if (speakId === currentSpeakId) {
               speakWithAI(text, speakId);
           }
       }
   } else {
       // NO RECORDING FOUND: FALLBACK TO GEMINI AI
       speakWithAI(text, speakId);
   }
};

// Prefetching is disabled for the AI fallback to avoid extra API hits
export const prefetch = (text: string) => {};

// Fixed: Added onEnded parameter to match usage in components/DraftPanel.tsx and implemented browser TTS with optional rate.
export const speakBrowserOnly = (text: string, onEnded?: () => void, rate: number = 1.0) => {
    if (!window.speechSynthesis) return;
    
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(processTextForSpeech(text));
    utterance.rate = rate;
    if (onEnded) {
        utterance.onend = () => onEnded();
        utterance.onerror = () => onEnded();
    }
    window.speechSynthesis.speak(utterance);
};

// Fixed: Implemented pause logic for browser-native TTS.
export const pauseBrowserSpeech = () => {
    if (window.speechSynthesis) {
        window.speechSynthesis.pause();
    }
};

// Fixed: Implemented resume logic for browser-native TTS.
export const resumeBrowserSpeech = () => {
    if (window.speechSynthesis) {
        window.speechSynthesis.resume();
    }
};
