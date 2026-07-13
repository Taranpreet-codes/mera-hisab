function hasUser() {
    return localStorage.getItem("meraHisaabUser");
}

function saveUser(userData) {
    localStorage.setItem(
        "meraHisaabUser",
        JSON.stringify(userData)
    );
}

function getUser() {
    return JSON.parse(
        localStorage.getItem("meraHisaabUser")
    );
}