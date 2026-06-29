import { AddIcon } from "@chakra-ui/icons";
import {
	Box,
	Button,
	CloseButton,
	Flex,
	FormControl,
	Image,
	Input,
	Modal,
	ModalBody,
	ModalCloseButton,
	ModalContent,
	ModalFooter,
	ModalHeader,
	ModalOverlay,
	Text,
	Textarea,
	useColorModeValue,
	useDisclosure,
} from "@chakra-ui/react";
import { useRef, useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import createPostAtom from "../atoms/createPostAtom";
import usePreviewImg from "../hooks/usePreviewImg";
import { BsFillImageFill } from "react-icons/bs";
import { useRecoilState, useRecoilValue } from "recoil";
import userAtom from "../atoms/userAtom";
import useShowToast from "../hooks/useShowToast";
import postsAtom from "../atoms/postsAtom";
import { useParams } from "react-router-dom";

const MAX_CHAR = 500;

const CreatePost = () => {
	const { isOpen, onOpen, onClose } = useDisclosure();
	const [createOpen, setCreateOpen] = useRecoilState(createPostAtom);

	// open modal when atom is set
	useEffect(() => {
		if (createOpen) onOpen();
	}, [createOpen]);

	// Close modal when route changes (prevents overlay hiding navigated pages like /following)
	const location = useLocation();
	useEffect(() => {
		if (createOpen) {
			onClose();
			setCreateOpen(false);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [location.pathname]);
	const [postText, setPostText] = useState("");
	const { handleImageChange, imgUrl, setImgUrl, file, setFile } = usePreviewImg();
	const [mediaType, setMediaType] = useState(null); // 'image' | 'video' | null
	const videoRef = useRef(null);
	const [videoFileName, setVideoFileName] = useState("");
	const imageRef = useRef(null);
	const [remainingChar, setRemainingChar] = useState(MAX_CHAR);
	const user = useRecoilValue(userAtom);
	const showToast = useShowToast();
	const [loading, setLoading] = useState(false);
	const [posts, setPosts] = useRecoilState(postsAtom);
	const { username } = useParams();

	const handleTextChange = (e) => {
		const inputText = e.target.value;

		if (inputText.length > MAX_CHAR) {
			const truncatedText = inputText.slice(0, MAX_CHAR);
			setPostText(truncatedText);
			setRemainingChar(0);
		} else {
			setPostText(inputText);
			setRemainingChar(MAX_CHAR - inputText.length);
		}
	};

	const handleCreatePost = async () => {
		setLoading(true);
		try {
			const formData = new FormData();
			formData.append("postedBy", user._id);
			formData.append("text", postText);
			if (mediaType) formData.append("mediaType", mediaType);
			if (file) formData.append("img", file);

			const res = await fetch("/api/posts/create", {
				method: "POST",
				body: formData,
			});

			const data = await res.json();
			if (data.error) {
				showToast("Error", data.error, "error");
				return;
			}
			showToast("Success", "Post created successfully", "success");
			if (username === user.username) {
				setPosts([data, ...posts]);
			}
			onClose();
			setPostText("");
			setImgUrl("");
			setFile(null);
			setMediaType(null);
		} catch (error) {
			showToast("Error", error, "error");
		} finally {
			setLoading(false);
		}
	};

	// Handle video selection and validation
	const handleVideoChange = (e) => {
		const videoFile = e.target.files[0];
		if (!videoFile) return;

		const maxSize = 100 * 1024 * 1024; // 100 MB in bytes
		const allowedTypes = ["video/mp4", "video/quicktime"]; // mp4, mov

		if (!allowedTypes.includes(videoFile.type)) {
			showToast("Invalid format", "Supported formats: MP4 or MOV", "error");
			return;
		}

		if (videoFile.size > maxSize) {
			showToast("File too large", "Maximum file size is 100 MB", "error");
			return;
		}

		// Check duration by loading metadata
		const objectUrl = URL.createObjectURL(videoFile);
		const vid = document.createElement("video");
		vid.preload = "metadata";
		vid.src = objectUrl;
		vid.onloadedmetadata = () => {
			URL.revokeObjectURL(objectUrl);
			const duration = vid.duration;
			if (duration > 300) {
				showToast("Too long", "Maximum length is 5 minutes (300 seconds)", "error");
				return;
			}

			setImgUrl(URL.createObjectURL(videoFile));
			setMediaType("video");
			setVideoFileName(videoFile.name);
			setFile(videoFile);
		};
	};

	return (
		<>
			<Button
				position={"fixed"}
				bottom={10}
				right={5}
				leftIcon={<AddIcon />}
				colorScheme="blue"
				borderRadius="full"
				size={{ base: "lg", sm: "lg" }}
				shadow="lg"
				onClick={() => { onOpen(); setCreateOpen(true); }}
				_hover={{ transform: "scale(1.05)", shadow: "xl" }}
				transition="all 0.2s"
			>
				Create Post
			</Button>

			<Modal isOpen={isOpen} onClose={() => { onClose(); setCreateOpen(false); }}>
				<ModalOverlay />

				<ModalContent maxW="500px">
					<ModalHeader borderBottom="1px solid" borderColor="gray.200">
						Create New Post
					</ModalHeader>
					<ModalCloseButton />
					<ModalBody pb={6}>
						<FormControl>
							<Textarea
								placeholder='What would you like to share?'
								onChange={handleTextChange}
								value={postText}
								minH="120px"
								resize="vertical"
								borderColor="gray.300"
								_focus={{ borderColor: "blue.500", boxShadow: "0 0 0 1px blue.500" }}
							/>
							<Flex justify="space-between" align="center" mt={2}>
								<Text fontSize='xs' color={"gray.500"}>
									{remainingChar} characters remaining
								</Text>
								<Text fontSize='xs' fontWeight='bold' color={remainingChar < 50 ? "red.500" : "gray.600"}>
									{remainingChar}/{MAX_CHAR}
								</Text>
							</Flex>
						</FormControl>

						{/* Media Upload Section */}
						<Box mt={6}>
							<Text fontSize="sm" fontWeight="semibold" mb={3} color="gray.700">
								Add Media (Optional)
							</Text>

							<Flex gap={3} wrap="wrap">
								<Button
									variant="outline"
									size="sm"
									leftIcon={<BsFillImageFill />}
									onClick={() => imageRef.current.click()}
									_hover={{ bg: "gray.50" }}
								>
									Photo
								</Button>

								<Button
									variant="outline"
									size="sm"
									onClick={() => videoRef.current.click()}
									_hover={{ bg: "gray.50" }}
								>
									Video
								</Button>
							</Flex>

							<Text fontSize='xs' color='gray.500' mt={2}>
								Video: MP4/MOV • Max 5 min • 100MB • 9:16 aspect ratio recommended
							</Text>

							<Input type='file' hidden ref={imageRef} onChange={(e) => { handleImageChange(e); setMediaType('image'); }} accept="image/*" />
							<Input type='file' hidden ref={videoRef} onChange={handleVideoChange} accept="video/mp4,video/quicktime" />
						</Box>

						{/* Preview Section */}
						{imgUrl && (
							<Box mt={6}>
								<Text fontSize="sm" fontWeight="semibold" mb={3} color="gray.700">
									Preview
								</Text>

								<Box position="relative" borderRadius="md" overflow="hidden" border="1px solid" borderColor="gray.200">
									{mediaType === 'video' ? (
										<video
											src={imgUrl}
											controls
											style={{
												width: '100%',
												height: 'auto',
												maxHeight: '300px',
												objectFit: 'contain'
											}}
										/>
									) : (
										<Image
											src={imgUrl}
											alt='Selected media'
											maxH="300px"
											w="full"
											objectFit="contain"
										/>
									)}

									<CloseButton
										onClick={() => {
											setImgUrl("");
											setMediaType(null);
											setVideoFileName("");
										}}
										position="absolute"
										top={2}
										right={2}
										bg="rgba(0,0,0,0.6)"
										color="white"
										_hover={{ bg: "rgba(0,0,0,0.8)" }}
										size="sm"
									/>
								</Box>

								{mediaType === 'video' && videoFileName && (
									<Text fontSize='xs' color='gray.600' mt={2}>
										{videoFileName}
									</Text>
								)}
							</Box>
						)}
					</ModalBody>

					<ModalFooter borderTop="1px solid" borderColor="gray.200" gap={3}>
						<Button
							variant="ghost"
							onClick={() => { onClose(); setCreateOpen(false); }}
							isDisabled={loading}
						>
							Cancel
						</Button>
						<Button
							colorScheme='blue'
							onClick={handleCreatePost}
							isLoading={loading}
							isDisabled={!postText.trim() && !imgUrl}
							loadingText="Posting..."
						>
							Post
						</Button>
					</ModalFooter>
				</ModalContent>
			</Modal>
		</>
	);
};

export default CreatePost;
