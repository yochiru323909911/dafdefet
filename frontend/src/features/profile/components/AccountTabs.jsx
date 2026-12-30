
import "../profile.css";

const tabs = [
  { id: "personal", label: "פרטים אישיים" },
  { id: "books", label: "הספרים שלי" },
  { id: "notifications", label: "התראות" },
  { id: "myloans", label: "השאלות שלי" },
  { id: "getloans", label: "ספרים מושאלים" },
  { id: "getrequests", label: "בקשות שהתקבלו" },
  { id: "waitlist", label: "הספרים שבמעקב שלי" }
];

const AccountTabs = ({ activeTab, onTabChange ,myLoansCount,getLoansCount,requestsCount,fetchFuncs}) => {
  return (
    <nav className="account-tabs">

      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={`account-tab ${
            activeTab === tab.id ? "active" : ""
          }`}
          onClick={() => {onTabChange(tab.id),tab.id==="myloans"?fetchFuncs.fetchMyLoans():tab.id==="getloans"?fetchFuncs.fetchGetLoans():fetchFuncs.fetchRequest()}}
        >
          {tab.label}
          {tab.id==="myloans"&&<>({myLoansCount?? "—"})</>}
          {tab.id==="getloans"&&<>({getLoansCount?? "—"})</>}
          {tab.id==="getrequests"&&<>({requestsCount?? "—"})</>}
        </button>
      ))}

    </nav>
  );
};

export default AccountTabs;
