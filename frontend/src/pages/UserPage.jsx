import { useEffect, useState } from "react";
import UserHeader from "../components/UserHeader";
import { useParams } from "react-router-dom";
import useShowToast from "../hooks/useShowToast";
import { Flex, Spinner } from "@chakra-ui/react";
import Post from "../components/Post";
import useGetUserProfile from "../hooks/useGetUserProfile";
import { useRecoilState } from "recoil";
import postsAtom from "../atoms/postsAtom";
import Comment from "../components/Comment";
import usePageMetadata from "../hooks/usePageMetadata";

const UserPage = () => {
	const { user, loading } = useGetUserProfile();
	const { username } = useParams();
	const showToast = useShowToast();
	const [posts, setPosts] = useRecoilState(postsAtom);
	const [fetchingPosts, setFetchingPosts] = useState(true);
	const [activeTab, setActiveTab] = useState("threads");
	const [savedPosts, setSavedPosts] = useState([]);
	const [fetchingSavedPosts, setFetchingSavedPosts] = useState(false);
	const [replies, setReplies] = useState([]);
	const [fetchingReplies, setFetchingReplies] = useState(false);

	usePageMetadata({
		title: user ? `${user.name || user.username} (@${user.username}) | Threads Clone` : "Profile | Threads Clone",
		description: user?.bio || `View public posts and profile details from @${username} on Threads Clone.`,
		noindex: loading || !user || user.isPrivate,
	});

	useEffect(() => {
		const getPosts = async () => {
			if (!user || activeTab !== "threads") return;
			setFetchingPosts(true);
			try {
				const res = await fetch(`/api/posts/user/${username}`);
				const data = await res.json();
				console.log(data);
				setPosts(data);
			} catch (error) {
				showToast("Error", error.message, "error");
				setPosts([]);
			} finally {
				setFetchingPosts(false);
			}
		};

		getPosts();
	}, [username, showToast, setPosts, user, activeTab]);

	       useEffect(() => {
		       const getReplies = async () => {
			       if (!user || activeTab !== "replies") return;
			       setFetchingReplies(true);
			       try {
				       const res = await fetch(`/api/posts/user/${username}/replies`);
				       const data = await res.json();
				       setReplies(data);
			       } catch (error) {
				       showToast("Error", error.message, "error");
				       setReplies([]);
			       } finally {
				       setFetchingReplies(false);
			       }
		       };
		       getReplies();
	       }, [username, showToast, user, activeTab]);

	useEffect(() => {
		const getSavedPosts = async () => {
			if (!user || activeTab !== "saved") return;
			setFetchingSavedPosts(true);
			try {
				const res = await fetch(`/api/posts/saved`, { credentials: "include" });
				const data = await res.json();
				setSavedPosts(Array.isArray(data) ? data : []);
			} catch (error) {
				showToast("Error", error.message, "error");
				setSavedPosts([]);
			} finally {
				setFetchingSavedPosts(false);
			}
		};

		getSavedPosts();
	}, [username, showToast, user, activeTab]);

	if (!user && loading) {
		return (
			<Flex justifyContent={"center"}>
				<Spinner size={"xl"} />
			</Flex>
		);
	}

	if (!user && !loading) return <h1>User not found</h1>;

	return (
		<>
			<UserHeader user={user} activeTab={activeTab} setActiveTab={setActiveTab} />

			{activeTab === "threads" && (
				<>
					{!fetchingPosts && posts.length === 0 && <h1>User has no posts.</h1>}
					{fetchingPosts && (
						<Flex justifyContent={"center"} my={12}>
							<Spinner size={"xl"} />
						</Flex>
					)}

					{posts.map((post) => (
						<Post key={post._id} post={post} postedBy={post.postedBy} />
					))}
				</>
			)}

			{activeTab === "replies" && (
				<>
					{!fetchingReplies && replies.length === 0 && <h1>User has no replies.</h1>}
					{fetchingReplies && (
						<Flex justifyContent={"center"} my={12}>
							<Spinner size={"xl"} />
						</Flex>
					)}

					{replies.map((reply, index) => (
						<Comment key={index} reply={reply} lastReply={index === replies.length - 1} />
					))}
				</>
			)}

			{activeTab === "saved" && (
				<>
					{!fetchingSavedPosts && savedPosts.length === 0 && <h1>You have no saved posts.</h1>}
					{fetchingSavedPosts && (
						<Flex justifyContent={"center"} my={12}>
							<Spinner size={"xl"} />
						</Flex>
					)}

					{savedPosts.map((post) => (
						<Post key={post._id} post={post} postedBy={post.postedBy} />
					))}
				</>
			)}
		</>
	);
};

export default UserPage;
