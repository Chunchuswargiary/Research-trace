ResearchTrace — offline research notebook
=========================================

Open index.html in a current browser. No installation, account, internet
connection, or build step is required.

Quick showcase (about 3 minutes)
--------------------------------

This walkthrough demonstrates the notebook using a sample research scenario.
The source entry in step 4 is explicitly a placeholder, not a real citation.

1. In "Research task", enter:

   What are you researching?
   How can researchers detect hallucinations in language models?

   Research question:
   Which methods help identify unsupported claims in generated answers?

   Click "Save research task". The task appears in Progress and the first
   milestone is completed.

2. In "Research activity", keep "Search" selected. Enter this exact query and
   click "Record activity":

   LLM hallucination detection methods

   Repeat the same query two more times. After the third entry, "Possible
   search loop" appears. The Activity log shows all three searches.

3. Demonstrate a checkpoint while the warning is visible. Enter this checkpoint
   name and click "Save checkpoint":

   Before adding evidence

4. In "Sources", add a clearly marked placeholder:

   Title: DEMO PLACEHOLDER — replace with a verified source
   Author or publisher: Not a real citation
   Year: leave blank
   Link: leave blank
   Why is it useful?: Placeholder only; use a real source for actual research.

   Click "Add source". The warning clears because a source was added, the
   source appears in the list, and the source milestone is completed. This
   demonstrates the feature; it does not verify or create a real source.

5. In "Research activity", choose "Research note", then enter:

   Compare the search results and record which claims have supporting evidence.

   Click "Record activity". The note appears in the Activity log and completes
   the last progress milestone.

6. Click "Restore" in the Checkpoint card. The notebook returns to step 3:
   the placeholder source and note disappear, and the repeated-search warning
   returns. This shows that a checkpoint restores the saved task, sources, and
   activity. To finish the showcase with the evidence visible, add the source
   and note again.

7. Optionally reload the page to show that notebook changes are retained in
   the same browser. Use "Reset notebook" to clear the demo when finished.

What works
----------
- Create and edit a research task and question.
- Record searches, notes, and other research activity.
- Add, link, and remove sources you have checked.
- See progress through four milestones: task, search, source, and note.
- Get a heads-up after the same search is recorded three times since the last
  source change. Search comparison ignores capitalization and extra spaces.
- Save a named checkpoint and restore the task, sources, and activity to it.
- Keep work in this browser between visits; reset the notebook when needed.
- Use the layout on desktop or mobile.

Files
-----
- index.html: page structure and forms.
- styles.css: layout and responsive styles.
- app.js: notebook behavior, search-loop indicator, checkpoints, and storage.

Limitations
-----------
This is a self-contained front-end demo. It does not search the web, verify
citations, connect to an AI model, or sync data between browsers or devices.
Notebook data is stored in this browser's local storage. The progress indicator
and repeated-search notice are demonstrations of tracking behavior, not proof
of research quality. Replace the placeholder source above with a real source
you have independently checked before using the notebook for actual research.
