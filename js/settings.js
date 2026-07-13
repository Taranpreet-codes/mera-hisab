function showSettings(){

app.innerHTML = `
${getTopBar()}
<div class="setup-container" style="min-height: auto; padding: 24px 20px;">

<h1>⚙️ Settings</h1>

<button onclick="changePin()">
🔐 Change PIN
</button>

<button onclick="exportData()">
📤 Export Backup
</button>

<button onclick="resetApp()">
🗑 Reset App
</button>

<button onclick="showDashboard()">
⬅ Back
</button>

</div>

`;

}
function changePin(){

const newPin =
prompt(
"Enter New PIN"
);

if(
!newPin ||
newPin.length !== 4
){

alert(
"PIN must be 4 digits"
);

return;

}

const user =
JSON.parse(
localStorage.getItem(
"meraHisaabUser"
)
);

user.pin =
newPin;

localStorage.setItem(
"meraHisaabUser",
JSON.stringify(user)
);

alert(
"PIN Updated 💜"
);

}
function exportData(){

const data = {

user:
JSON.parse(
localStorage.getItem(
"meraHisaabUser"
)
),

transactions:
getTransactions(),

goals:
JSON.parse(
localStorage.getItem(
"goals"
) || "[]"
),

loans:
JSON.parse(
localStorage.getItem(
"loans"
) || "[]"
)

};

const blob =
new Blob(
[
JSON.stringify(
data,
null,
2
)
],
{
type:
"application/json"
}
);

const url =
URL.createObjectURL(
blob
);

const a =
document.createElement(
"a"
);

a.href = url;

a.download =
"mera-hisaab-backup.json";

a.click();

}
function resetApp(){

const confirmReset =
confirm(
"Delete all data?"
);

if(!confirmReset){

return;

}

localStorage.clear();

location.reload();

}