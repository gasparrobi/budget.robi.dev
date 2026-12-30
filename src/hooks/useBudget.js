import { useCallback, useEffect, useState } from 'react';
import { demoState } from '../lib/demo';
import { renameCategory } from '../lib/categories';
import { mergeImport, readFile, removeImport } from '../lib/importing';
import { ruleFinder } from '../lib/rules';
import { clear, emptyState, load, save } from '../lib/storage';

const appDemo = () => demoState(new Date(), { running: true });

// Drops ?demo from the address, so a reload keeps showing the user's own data.
const leaveDemoAddress = () => {
  const { pathname, hash } = window.location;
  window.history.replaceState(window.history.state, '', pathname + hash);
};

// Holds the budget. Demo changes live in memory only; own data is saved in the browser.
export default function useBudget() {
  const [budget, setBudget] = useState(null);
  const [isDemo, setIsDemo] = useState(true);
  const [saveFailed, setSaveFailed] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);

  useEffect(() => {
    const saved = load();
    const wantsDemo = new URLSearchParams(window.location.search).has('demo');
    setHasSaved(Boolean(saved));
    setIsDemo(!saved || wantsDemo);
    setBudget(saved && !wantsDemo ? saved : appDemo());
  }, []);

  const commit = useCallback(
    (next, demo = isDemo) => {
      setBudget(next);
      setIsDemo(demo);
      if (demo) return;
      setSaveFailed(!save(next));
      leaveDemoAddress();
    },
    [isDemo]
  );

  const importFile = async (file) => {
    const result = mergeImport(
      isDemo ? load() ?? emptyState() : budget,
      await readFile(file)
    );
    commit(result.state, false);
    const id = result.state.imports[result.state.imports.length - 1].id;
    const added = result.state.transactions.filter((tx) => tx.importIds[0] === id);
    return { ...result, sorted: added.filter(ruleFinder(result.state.rules)).length };
  };

  const editTransactions = (ids, change) => {
    const edits = { ...budget.edits };
    ids.forEach((id) => {
      edits[id] = { ...edits[id], ...change };
    });
    commit({ ...budget, edits });
  };

  const setRules = (rules) => commit({ ...budget, rules });

  const ignorePayment = (key, ignore) =>
    commit({
      ...budget,
      ignored: [
        ...budget.ignored.filter((item) => item !== key),
        ...(ignore ? [key] : []),
      ],
    });

  // Without an answer the question is open again.
  const answerTransfer = (key, answer) => {
    const { [key]: before, ...transfers } = budget.transfers;
    commit({
      ...budget,
      transfers: answer ? { ...transfers, [key]: answer } : transfers,
    });
  };

  // Returns what is needed to undo it.
  const rename = (from, to) => {
    const next = renameCategory(budget, from, to);
    commit(next);
    const { names, limits, styles, rules, edits } = budget;
    return { names, limits, styles, rules, edits };
  };

  const setStyle = (category, style) =>
    commit({ ...budget, styles: { ...budget.styles, [category]: style } });

  // Puts back the corrections that these transactions had before a change, and the rules
  // when those changed.
  const undoEdits = ({ ids, before, rules = budget.rules }) => {
    const edits = { ...budget.edits };
    ids.forEach((id) => {
      if (before[id]) edits[id] = before[id];
      else delete edits[id];
    });
    commit({ ...budget, edits, rules });
  };

  const setLimit = (category, amount) =>
    commit({
      ...budget,
      limits: { ...budget.limits, [category]: amount },
    });

  const removeLimit = (category) => {
    const { [category]: removed, ...limits } = budget.limits;
    commit({ ...budget, limits });
  };

  const saveGoal = (goal) =>
    commit({
      ...budget,
      goals: budget.goals.some((item) => item.id === goal.id)
        ? budget.goals.map((item) => (item.id === goal.id ? goal : item))
        : [...budget.goals, goal],
    });

  const removeGoal = (id) =>
    commit({ ...budget, goals: budget.goals.filter((goal) => goal.id !== id) });

  const openSaved = () => {
    setBudget(load());
    setIsDemo(false);
    leaveDemoAddress();
  };

  const restore = (state) => {
    setHasSaved(true);
    commit(state, false);
  };

  const deleteAll = () => {
    clear();
    setSaveFailed(false);
    setHasSaved(false);
    commit(appDemo(), true);
  };

  return {
    budget,
    isDemo,
    saveFailed,
    hasSaved,
    openSaved,
    importFile,
    dropImport: (id) => commit(removeImport(budget, id)),
    editTransactions,
    undoEdits,
    setRules,
    ignorePayment,
    answerTransfer,
    rename,
    undoRename: (before) => commit({ ...budget, ...before }),
    setStyle,
    setLimit,
    removeLimit,
    saveGoal,
    removeGoal,
    restore,
    deleteAll,
  };
}
