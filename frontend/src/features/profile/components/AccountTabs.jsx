
import "../profile.css";

const tabs = [
  { id: "personal", label: "פרטים אישיים" },
  { id: "books", label: "הספרים שלי" },
  { id: "notifications", label: "התראות" },
  { id: "myloans", label: "השאלות שלי" },
  { id: "getloans", label: "ספרים מושאלים" },
  { id: "myreviews", label: "ביקורות שלי" },
  { id: "getrequests", label: "בקשות שהתקבלו" },
  { id: "waitlist", label: "הספרים שבמעקב שלי" }
];

const AccountTabs = ({
  activeTab,
  onTabChange,
  myLoansCount,
  getLoansCount,
  requestsCount,
  fetchFuncs
}) => {
  const handleTabClick = (tabId) => {
    onTabChange(tabId);

    if (tabId === "myloans") {
      fetchFuncs.fetchMyLoans();
    } else if (tabId === "getloans") {
      fetchFuncs.fetchGetLoans();
    } else if (tabId === "getrequests") {
      fetchFuncs.fetchRequest();
    }
  };

  return (
    <nav className="account-tabs">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={`account-tab ${
            activeTab === tab.id ? "active" : ""
          }`}
          onClick={() => handleTabClick(tab.id)}
        >
          {tab.label}

          {tab.id === "myloans" && <>({myLoansCount ?? "—"})</>}
          {tab.id === "getloans" && <>({getLoansCount ?? "—"})</>}
          {tab.id === "getrequests" && <>({requestsCount ?? "—"})</>}
        </button>
      ))}
    </nav>
  );
};

export default AccountTabs;
