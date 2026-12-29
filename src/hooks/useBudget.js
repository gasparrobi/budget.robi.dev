import { useCallback, useEffect, useState } from 'react';
import { demoState } from '../lib/demo';
import { mergeImport, readFile, removeImport } from '../lib/importing';
import { clear, emptyState, load, save } from '../lib/storage';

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
    setBudget(saved && !wantsDemo ? saved : demoState());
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
    return result;
  };

  const editTransactions = (ids, change) => {
    const edits = { ...budget.edits };
    ids.forEach((id) => {
      edits[id] = { ...edits[id], ...change };
    });
    commit({ ...budget, edits });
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

  const deleteAll = () => {
    clear();
    setSaveFailed(false);
    setHasSaved(false);
    commit(demoState(), true);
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
    setLimit,
    removeLimit,
    saveGoal,
    removeGoal,
    deleteAll,
  };
}
