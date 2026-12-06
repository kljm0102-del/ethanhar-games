const ADO_SESSION = (() => {
  const { PROFILE_KEY, createProfileStore, trackDiscovery } = __module19;
  const { syncArchive } = __module15;
  const { withFeedback } = __module9;
  const { tutorialAction } = __module18;
  const engine = __module17;

  const CAMPAIGN_PROFILE_KEY = 'arkenia-g24-common';
  const LEGACY_CAMPAIGN_KEY = 'arkenia-campaign-candidate-v1';
  const TUTORIAL_KEY = 'arkenia-tutorial-v1';

  function syncProgress(profile, run) {
    if (!run) return [];
    trackDiscovery(profile, run);
    return syncArchive(profile, run);
  }

  function createCampaignSession(getStorage) {
    const store = createProfileStore({
      getItem(key) {
        const storage = getStorage();
        if (key !== PROFILE_KEY) return storage.getItem(key);
        return storage.getItem(CAMPAIGN_PROFILE_KEY)
          ?? storage.getItem(LEGACY_CAMPAIGN_KEY)
          ?? storage.getItem(PROFILE_KEY);
      },
      setItem(_key, value) {
        getStorage().setItem(CAMPAIGN_PROFILE_KEY, value);
      }
    });

    function readTutorialFlag() {
      try { return getStorage().getItem(TUTORIAL_KEY) === 'seen'; }
      catch { return false; }
    }

    function markTutorialSeen(profile) {
      profile.tutorialSeen = true;
      store.save(profile);
      try { getStorage().setItem(TUTORIAL_KEY, 'seen'); }
      catch { /* Tutorial flag storage is optional. */ }
    }

    function saveRun(profile, run) {
      profile.run = run;
      const messages = syncProgress(profile, run);
      store.save(profile);
      return messages;
    }

    return { store, readTutorialFlag, markTutorialSeen, saveRun };
  }

  function executeRunAction(run, type, args, practice = null) {
    return withFeedback(run, () =>
      practice ? tutorialAction(practice, type, args) : engine[type](run, ...args)
    );
  }

  function finishRunEvent(run) {
    run.screen = 'map';
  }

  return { createCampaignSession, syncProgress, executeRunAction, finishRunEvent };
})();
