import { atom } from "recoil";

let initialUser = null;
try {
	const storedUser = localStorage.getItem("user-threads");
	initialUser = storedUser ? JSON.parse(storedUser) : null;
} catch (err) {
	localStorage.removeItem("user-threads");
}

const userAtom = atom({
	key: "userAtom",
	default: initialUser,
});

export default userAtom;
