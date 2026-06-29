import { SearchIcon } from "@chakra-ui/icons";
import {
	Box,
	Button,
	Flex,
	Input,
	Skeleton,
	SkeletonCircle,
	Text,
	useColorModeValue,
	VStack,
	HStack,
	Badge,
	Modal,
	ModalOverlay,
	ModalContent,
	ModalHeader,
	ModalBody,
	ModalCloseButton,
	useDisclosure,
	Avatar,
	AvatarBadge,
	IconButton,
} from "@chakra-ui/react";
import Conversation from "../components/Conversation";
import { GiConversation } from "react-icons/gi";
import { BsChat, BsPhone, BsPlus, BsThreeDotsVertical, BsPeople, BsPeopleFill } from "react-icons/bs";
import MessageContainer from "../components/MessageContainer";
import { useEffect, useState } from "react";
import useShowToast from "../hooks/useShowToast";
import { useRecoilState, useRecoilValue } from "recoil";
import { conversationsAtom, selectedConversationAtom } from "../atoms/messagesAtom";
import userAtom from "../atoms/userAtom";
import { useSocket } from "../context/SocketContext";

const ChatPage = () => {
	const [searchingUser, setSearchingUser] = useState(false);
	const [loadingConversations, setLoadingConversations] = useState(true);
	const [searchText, setSearchText] = useState("");
	const [selectedConversation, setSelectedConversation] = useRecoilState(selectedConversationAtom);
	const [conversations, setConversations] = useRecoilState(conversationsAtom);
	const [filterTab, setFilterTab] = useState("all"); // all, unread, favourites
	const [newChatSearch, setNewChatSearch] = useState("");
	const [friends, setFriends] = useState([]); // Mock friends list - you can fetch from API
	const currentUser = useRecoilValue(userAtom);
	const showToast = useShowToast();
	const { socket, onlineUsers } = useSocket();
	const { isOpen: isNewChatOpen, onOpen: onNewChatOpen, onClose: onNewChatClose } = useDisclosure();

	// Count unread messages
	const unreadCount = conversations.filter((conv) => conv.lastMessage && !conv.lastMessage.seen).length;

	useEffect(() => {
		socket?.on("messagesSeen", ({ conversationId }) => {
			setConversations((prev) => {
				const updatedConversations = prev.map((conversation) => {
					if (conversation._id === conversationId) {
						return {
							...conversation,
							lastMessage: {
								...conversation.lastMessage,
								seen: true,
							},
						};
					}
					return conversation;
				});
				return updatedConversations;
			});
		});
	}, [socket, setConversations]);

	useEffect(() => {
		const getConversations = async () => {
			try {
				const res = await fetch("/api/messages/conversations");
				const data = await res.json();
				if (data.error) {
					showToast("Error", data.error, "error");
					return;
				}
				console.log(data);
				setConversations(data);
			} catch (error) {
				showToast("Error", error.message, "error");
			} finally {
				setLoadingConversations(false);
			}
		};

		getConversations();
	}, [showToast, setConversations]);

	useEffect(() => {
		const getFriends = async () => {
			try {
				const res = await fetch(`/api/users/profile/${currentUser.username}`);
				const user = await res.json();
				if (user.error) {
					setFriends([]);
					return;
				}
				const friendIds = [...new Set([...(user.followers || []), ...(user.following || [])])];
				if (friendIds.length === 0) {
					setFriends([]);
					return;
				}
				// Fetch user details for friend IDs
				const friendsData = await Promise.all(
					friendIds.map(async (id) => {
						try {
							const res = await fetch(`/api/users/profile/${id}`);
							const friend = await res.json();
							return friend.error ? null : friend;
						} catch {
							return null;
						}
					})
				);
				setFriends(friendsData.filter(Boolean).map(f => ({
					_id: f._id,
					username: f.username,
					profilePic: f.profilePic,
					isOnline: onlineUsers.includes(f._id),
				})));
			} catch (error) {
				setFriends([]);
			}
		};

		if (currentUser?.username) {
			getFriends();
		}
	}, [currentUser, onlineUsers]);

	const handleConversationSearch = async (e) => {
		e.preventDefault();
		setSearchingUser(true);
		try {
			const res = await fetch(`/api/users/profile/${searchText}`);
			const searchedUser = await res.json();
			if (searchedUser.error) {
				showToast("Error", searchedUser.error, "error");
				return;
			}

			const messagingYourself = searchedUser._id === currentUser._id;
			if (messagingYourself) {
				showToast("Error", "You cannot message yourself", "error");
				return;
			}

			const conversationAlreadyExists = conversations.find(
				(conversation) => conversation.participants?.some((p) => p._id === searchedUser._id)
			);
			if (conversationAlreadyExists) {
				setSelectedConversation({
					_id: conversationAlreadyExists._id,
					userId: searchedUser._id,
					username: searchedUser.username,
					userProfilePic: searchedUser.profilePic,
				});
				return;
			}

			const mockConversation = {
				mock: true,
				lastMessage: {
					text: "",
					sender: "",
				},
				_id: Date.now(),
				participants: [
					{
						_id: searchedUser._id,
						username: searchedUser.username,
						profilePic: searchedUser.profilePic,
					},
				],
			};
			setConversations((prevConvs) => [...prevConvs, mockConversation]);
		} catch (error) {
			showToast("Error", error.message, "error");
		} finally {
			setSearchingUser(false);
		}
	};

	// Filter conversations based on selected tab
	const getFilteredConversations = () => {
		const filtered = conversations.filter((conversation) => conversation.participants && conversation.participants.length > 0);
		if (filterTab === "unread") {
			return filtered.filter((conv) => conv.lastMessage && !conv.lastMessage.seen);
		}
		if (filterTab === "favourites") {
			return filtered.filter((conv) => conv.favourite); // Add favourite field to schema if needed
		}
		return filtered;
	};

	const bgColor = useColorModeValue("white", "gray.dark");
	const borderColor = useColorModeValue("gray.200", "gray.700");
	const hoverBg = useColorModeValue("gray.100", "gray.700");
	const textColor = useColorModeValue("gray.800", "white");
	const tabActiveBg = useColorModeValue("blue.500", "blue.400");

	return (
		<Box
			position={"absolute"}
			left={"50%"}
			w={{ base: "100%", md: "100%", lg: "100%" }}
			h="100vh"
			p={0}
			transform={"translateX(-50%)"}
			display={"flex"}
			bg={bgColor}
		>
			{/* Left Sidebar - Icons (5% width) */}
			<Flex
				w={{ base: "16", md: "20" }}
				flexDirection={"column"}
				alignItems={"center"}
				justifyContent={"flex-start"}
				py={4}
				px={2}
				borderRight={"1px"}
				borderColor={borderColor}
				bg={useColorModeValue("gray.50", "gray.900")}
				gap={6}
			>
				<Box
					cursor={"pointer"}
					p={3}
					borderRadius={"lg"}
					_hover={{ bg: hoverBg }}
					color={textColor}
					transition={"all 0.2s"}
				>
					<BsChat size={24} />
				</Box>
				<Box
					cursor={"pointer"}
					p={3}
					borderRadius={"lg"}
					_hover={{ bg: hoverBg }}
					color={textColor}
					transition={"all 0.2s"}
				>
					<BsPhone size={24} />
				</Box>
			</Flex>

			{/* Middle Section - Conversations (15% of remaining) */}
			<Flex
				flex={{ base: "1", md: "0 0 25%" }}
				flexDirection={"column"}
				borderRight={"1px"}
				borderColor={borderColor}
				bg={bgColor}
				maxW={{ md: "350px" }}
			>
				{/* Header */}
				<Flex
					p={4}
					alignItems={"center"}
					justifyContent={"space-between"}
					borderBottom={"1px"}
					borderColor={borderColor}
				>
					<Text fontSize={"xl"} fontWeight={"bold"} color={textColor}>
						Chat
					</Text>
					<HStack spacing={2}>
						<IconButton
							aria-label="New chat"
							icon={<BsPlus size={20} />}
							size={"sm"}
							variant={"ghost"}
							colorScheme={"blue"}
							onClick={onNewChatOpen}
							borderRadius={"full"}
						/>
						<IconButton
							aria-label="More options"
							icon={<BsThreeDotsVertical size={20} />}
							size={"sm"}
							variant={"ghost"}
							borderRadius={"full"}
						/>
					</HStack>
				</Flex>

				{/* Search Bar */}
				<Box p={4} borderBottom={"1px"} borderColor={borderColor}>
					<form onSubmit={handleConversationSearch}>
						<Flex alignItems={"center"} gap={2}>
							<Input
								placeholder="Search or start a new chat"
								onChange={(e) => setSearchText(e.target.value)}
								size={"sm"}
								borderRadius={"full"}
								bg={useColorModeValue("gray.200", "gray.700")}
								border={"none"}
								_focus={{
									bg: useColorModeValue("gray.300", "gray.600"),
									boxShadow: "none",
								}}
							/>
							<Button
								size={"sm"}
								onClick={handleConversationSearch}
								isLoading={searchingUser}
								colorScheme="blue"
								borderRadius={"full"}
							>
								<SearchIcon />
							</Button>
						</Flex>
					</form>
				</Box>

				{/* Filter Tabs */}
				<HStack
					p={3}
					spacing={2}
					borderBottom={"1px"}
					borderColor={borderColor}
					overflowX={"auto"}
					css={{ "&::-webkit-scrollbar": { height: "4px" }, "&::-webkit-scrollbar-thumb": { background: "gray" } }}
				>
					<Button
						size={"sm"}
						variant={filterTab === "all" ? "solid" : "ghost"}
						colorScheme={filterTab === "all" ? "blue" : "gray"}
						onClick={() => setFilterTab("all")}
						borderRadius={"full"}
					>
						All
					</Button>
					<Button
						size={"sm"}
						variant={filterTab === "unread" ? "solid" : "ghost"}
						colorScheme={filterTab === "unread" ? "blue" : "gray"}
						onClick={() => setFilterTab("unread")}
						borderRadius={"full"}
					>
						Unread {unreadCount > 0 && <Badge ml={1} colorScheme="red">{unreadCount}</Badge>}
					</Button>
					<Button
						size={"sm"}
						variant={filterTab === "favourites" ? "solid" : "ghost"}
						colorScheme={filterTab === "favourites" ? "blue" : "gray"}
						onClick={() => setFilterTab("favourites")}
						borderRadius={"full"}
					>
						Favourites
					</Button>
				</HStack>

				{/* Conversations List */}
				<Box flex={1} overflowY={"auto"} css={{ "&::-webkit-scrollbar": { width: "6px" } }}>
					{loadingConversations &&
						[0, 1, 2, 3, 4].map((_, i) => (
							<Flex key={i} gap={4} alignItems={"center"} p={3} borderBottom={"1px"} borderColor={borderColor}>
								<Box>
									<SkeletonCircle size={"10"} />
								</Box>
								<Flex w={"full"} flexDirection={"column"} gap={3}>
									<Skeleton h={"10px"} w={"80px"} />
									<Skeleton h={"8px"} w={"90%"} />
								</Flex>
							</Flex>
						))}

					{!loadingConversations &&
						getFilteredConversations().map((conversation) => (
							<Conversation
								key={conversation._id}
								isOnline={onlineUsers.includes(conversation.participants?.[0]?._id)}
								conversation={conversation}
							/>
						))}

					{!loadingConversations && getFilteredConversations().length === 0 && (
						<Flex
							flexDir={"column"}
							alignItems={"center"}
							justifyContent={"center"}
							h={"200px"}
							color={useColorModeValue("gray.500", "gray.400")}
						>
							<Text fontSize={"sm"}>No conversations yet</Text>
						</Flex>
					)}
				</Box>
			</Flex>

			{/* Right Section - Messages (80% of remaining width) */}
			<Flex flex={{ base: "1", md: "1" }} flexDirection={"column"} bg={bgColor}>
				{!selectedConversation._id && (
					<Flex
						flex={1}
						borderRadius={"md"}
						flexDir={"column"}
						alignItems={"center"}
						justifyContent={"center"}
						height={"100%"}
						color={useColorModeValue("gray.400", "gray.500")}
					>
						<GiConversation size={100} opacity={0.5} />
						<Text fontSize={18} mt={4}>
							Select a conversation to start messaging
						</Text>
					</Flex>
				)}

				{selectedConversation._id && <MessageContainer />}
			</Flex>

			{/* New Chat Modal */}
			<Modal isOpen={isNewChatOpen} onClose={onNewChatClose} size="lg">
				<ModalOverlay />
				<ModalContent
					position="absolute"
					left="20%"
					top="0"
					h="100vh"
					maxW="350px"
					borderRadius={0}
					borderRight="1px"
					borderColor={borderColor}
				>
					<ModalHeader
						borderBottom="1px"
						borderColor={borderColor}
						fontSize="xl"
						fontWeight="bold"
						color={textColor}
					>
						New chat
					</ModalHeader>
					<ModalCloseButton />

					<ModalBody p={0}>
						<VStack spacing={0} align="stretch">
							{/* Search Bar */}
							<Box p={4} borderBottom="1px" borderColor={borderColor}>
								<Input
									placeholder="Search name"
									value={newChatSearch}
									onChange={(e) => setNewChatSearch(e.target.value)}
									size="sm"
									borderRadius="full"
									bg={useColorModeValue("gray.200", "gray.700")}
									border="none"
									_focus={{
										bg: useColorModeValue("gray.300", "gray.600"),
										boxShadow: "none",
									}}
								/>
							</Box>

							{/* New Group */}
							<Flex
								p={4}
								alignItems="center"
								cursor="pointer"
								_hover={{ bg: hoverBg }}
								borderBottom="1px"
								borderColor={borderColor}
							>
								<Avatar
									icon={<BsPeople size={20} />}
									size="sm"
									mr={3}
									color={textColor}
									bg={useColorModeValue("gray.300", "gray.600")}
								/>
								<Text fontWeight="semibold" color={textColor}>
									New group
								</Text>
							</Flex>

							{/* New Community */}
							<Flex
								p={4}
								alignItems="center"
								cursor="pointer"
								_hover={{ bg: hoverBg }}
								borderBottom="1px"
								borderColor={borderColor}
							>
								<Avatar
									icon={<BsPeopleFill size={20} />}
									size="sm"
									mr={3}
									color={textColor}
									bg={useColorModeValue("gray.300", "gray.600")}
								/>
								<Text fontWeight="semibold" color={textColor}>
									New community
								</Text>
							</Flex>

							{/* Friends List */}
							<Box flex={1} overflowY="auto">
								{friends.length === 0 ? (
									<Flex
										flexDir={"column"}
										alignItems={"center"}
										justifyContent={"center"}
										h={"200px"}
										color={useColorModeValue("gray.500", "gray.400")}
									>
										<Text fontSize={"sm"}>No followers and following in the list</Text>
									</Flex>
								) : (
									friends
										.filter((friend) =>
											friend.username.toLowerCase().includes(newChatSearch.toLowerCase())
										)
										.map((friend) => (
											<Flex
												key={friend._id}
												p={3}
												alignItems="center"
												cursor="pointer"
												_hover={{ bg: hoverBg }}
												onClick={() => {
													// Start conversation with this friend
													const mockConversation = {
														mock: true,
														lastMessage: {
															text: "",
															sender: "",
														},
														_id: Date.now(),
														participants: [
															{
																_id: friend._id,
																username: friend.username,
																profilePic: friend.profilePic,
															},
														],
													};
													setConversations((prevConvs) => [...prevConvs, mockConversation]);
													setSelectedConversation({
														_id: mockConversation._id,
														userId: friend._id,
														username: friend.username,
														userProfilePic: friend.profilePic,
													});
													onNewChatClose();
												}}
											>
												<Avatar
													src={friend.profilePic}
													size="sm"
													mr={3}
													name={friend.username}
												>
													{friend.isOnline && (
														<AvatarBadge boxSize="0.8em" bg="green.500" />
													)}
												</Avatar>
												<Text color={textColor}>{friend.username}</Text>
											</Flex>
										))
								)}
							</Box>
						</VStack>
					</ModalBody>
				</ModalContent>
			</Modal>
		</Box>
	);
};

export default ChatPage;
