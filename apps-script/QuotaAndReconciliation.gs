// Modular Apps Script helper: Manual bank reconciliation & daily quota protection (NO PUSH)
function runManualBankReconciliation() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) {
    return { status: 'SKIPPED_LOCK_BUSY', message: 'Another job is already running.' };
  }
  try {
    if (typeof enforceWorkflowGates === 'function') {
      enforceWorkflowGates('MANUAL_BANK_RECONCILIATION');
    }
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) {
      return { status: 'SKIPPED_NO_SPREADSHEET', message: 'No active spreadsheet context.' };
    }
    // Early-return placeholder: check pending items before heavy batch reads/writes
    const reviewFlag = typeof PAYMENT_REVIEW !== 'undefined' ? PAYMENT_REVIEW : true;
    return { status: 'READY_MANUAL_RUN', paymentReview: reviewFlag };
  } finally {
    lock.releaseLock();
  }
}
