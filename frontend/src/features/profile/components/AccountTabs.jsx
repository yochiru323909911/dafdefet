
import "../profile.css";

const tabs = [
  { id: "personal", label: "פרטים אישיים" },
  { id: "books", label: "הספרים שלי" },
  { id: "notifications", label: "התראות" }
];

const AccountTabs = ({ activeTab, onTabChange }) => {
  return (
    <nav className="account-tabs">

      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={`account-tab ${
            activeTab === tab.id ? "active" : ""
          }`}
          onClick={() => onTabChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}

    </nav>
  );
};

export default AccountTabs;
