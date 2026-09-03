import {
    Box,
    VStack,
    InputGroup,
    HStack, 
    Input,
    InputLeftElement,
    Avatar,
    Link,
    List,
    ListItem,
    Spinner,
    Text,
    IconButton,
    Flex,
    CloseButton,
    useColorModeValue,
} from "@chakra-ui/react";
import { RxAvatar } from "react-icons/rx";
import { AiOutlineHome } from "react-icons/ai";
import { FaPlay } from "react-icons/fa";
import { BsFillChatQuoteFill } from "react-icons/bs";
import { MdOutlineSettings, MdAdminPanelSettings } from "react-icons/md";
import { FaSearch, FaShoppingBag } from "react-icons/fa";
import { AddIcon } from "@chakra-ui/icons";
import { useState, useEffect, useRef } from "react";
import { Link as RouterLink, useNavigate, useLocation } from "react-router-dom";
import { useRecoilValue, useSetRecoilState } from "recoil";
import userAtom from "../atoms/userAtom";
import createPostAtom from "../atoms/createPostAtom";

export default function LeftSidebar() {
    const user = useRecoilValue(userAtom);
    const setCreateOpen = useSetRecoilState(createPostAtom);
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const timer = useRef();
    const mobileBg = useColorModeValue("gray.50", "gray.800");
    const mobileColor = useColorModeValue("gray.800", "gray.100");
    const mobileBorder = useColorModeValue("gray.200", "gray.700");
    const sidebarBg = useColorModeValue("white", "gray.900");
    const sidebarBorder = useColorModeValue("gray.200", "gray.800");
    const itemHoverBg = useColorModeValue("gray.100", "gray.800");
    const activeIconBg = useColorModeValue("gray.100", "gray.800");
    const modalBg = useColorModeValue("white", "gray.900");
    const modalBorder = useColorModeValue("gray.100", "gray.800");
    const searchRowHoverBg = useColorModeValue("gray.50", "gray.800");
    const secondaryTextColor = useColorModeValue("gray.500", "gray.400");
    const itemDividerColor = useColorModeValue("gray.100", "gray.800");
    const [hover, setHover] = useState(false);
    const handleCloseSearch = () => {
        setSearchOpen(false);
        setQuery("");
        };

    useEffect(() => {
        if (!query) {
            setResults([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(async () => {
            try {
                const res = await fetch(`/api/users/search?q=${encodeURIComponent(query)}`);
                const data = await res.json();
                setResults(data || []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }, 300);

        return () => clearTimeout(timer.current);
    }, [query]);

    return (
        <>
            {/* Desktop left sidebar (narrow vertical bar) */}
            <Box
                position="fixed"
                left={0}
                top={0}
                height="100vh"
                width={hover ? "240px" : "76px"}
                zIndex={20}
                display={{ base: "none", md: "block" }}
                bg={sidebarBg}
                borderRightWidth="1px"
                borderRightColor={sidebarBorder}
                px={3}
                py={5}
                transition="width 0.2s ease-in-out"
                onMouseEnter={() => setHover(true)}
                onMouseLeave={() => setHover(false)}
            >
                <Flex direction="column" height="100%" justify="space-between" align="stretch">
                {/* Upper Navigation Items */}
                <VStack spacing={2} align="stretch" width="100%">
                    {user ? (
                    <Link 
                        as={RouterLink} 
                        to={`/${user?.username}`} 
                        _hover={{ textDecoration: "none" }}
                    >
                        <Flex
                        align="center"
                        px={3}
                        py={3}
                        borderRadius="xl"
                        cursor="pointer"
                        _hover={{ bg: itemHoverBg }}
                        transition="background 0.15s ease"
                        >
                        <Avatar name={user?.name} src={user?.profilePic} size="xs" mx={1} />
                        {hover && (
                            <Text ml={4} fontSize="sm" fontWeight={500} noOfLines={1}>
                            Profile
                            </Text>
                        )}
                        </Flex>
                    </Link>
                    ) : (
                    <Link as={RouterLink} to="/" _hover={{ textDecoration: "none" }}>
                        <Flex
                        align="center"
                        px={3}
                        py={3}
                        borderRadius="xl"
                        cursor="pointer"
                        _hover={{ bg: itemHoverBg }}
                        transition="background 0.15s ease"
                        >
                        <IconButton
                            aria-label="Home"
                            icon={<AiOutlineHome size={22} />}
                            variant="ghost"
                            minW="auto"
                            height="auto"
                            _hover={{ bg: "transparent" }}
                            _active={{ bg: "transparent" }}
                            mx={1}
                        />
                        {hover && (
                            <Text ml={4} fontSize="sm" fontWeight={500}>
                            Home
                            </Text>
                        )}
                        </Flex>
                    </Link>
                    )}

                    <Flex
                    align="center"
                    px={3}
                    py={3}
                    borderRadius="xl"
                    cursor="pointer"
                    _hover={{ bg: itemHoverBg }}
                    transition="background 0.15s ease"
                    onClick={() => navigate("/reels")}
                    >
                    <IconButton
                        aria-label="Reels"
                        icon={<FaPlay size={18} />}
                        variant="ghost"
                        minW="auto"
                        height="auto"
                        _hover={{ bg: "transparent" }}
                        _active={{ bg: "transparent" }}
                        mx={1}
                    />
                    {hover && (
                        <Text ml={4} fontSize="sm" fontWeight={500}>
                        Reels
                        </Text>
                    )}
                    </Flex>

                    <Flex
                    align="center"
                    px={3}
                    py={3}
                    borderRadius="xl"
                    cursor="pointer"
                    _hover={{ bg: itemHoverBg }}
                    transition="background 0.15s ease"
                    onClick={() => setSearchOpen(true)}
                    >
                    <IconButton
                        aria-label="Search users"
                        icon={<FaSearch size={18} />}
                        variant="ghost"
                        minW="auto"
                        height="auto"
                        _hover={{ bg: "transparent" }}
                        _active={{ bg: "transparent" }}
                        mx={1}
                    />
                    {hover && (
                        <Text ml={4} fontSize="sm" fontWeight={500}>
                        Search
                        </Text>
                    )}
                    </Flex>

                    <Link as={RouterLink} to="/chat" _hover={{ textDecoration: "none" }} width="100%">
                    <Flex
                        align="center"
                        px={3}
                        py={3}
                        borderRadius="xl"
                        cursor="pointer"
                        _hover={{ bg: itemHoverBg }}
                        transition="background 0.15s ease"
                    >
                        <IconButton
                        aria-label="Chat"
                        icon={<BsFillChatQuoteFill size={18} />}
                        variant="ghost"
                        minW="auto"
                        height="auto"
                        _hover={{ bg: "transparent" }}
                        _active={{ bg: "transparent" }}
                        mx={1}
                        />
                        {hover && (
                        <Text ml={4} fontSize="sm" fontWeight={500}>
                            Messages
                        </Text>
                        )}
                    </Flex>
                    </Link>
                </VStack>

                {/* Footer Navigation Items */}
                <VStack spacing={2} align="stretch" width="100%">
                    <Flex
                    align="center"
                    px={3}
                    py={2}
                    borderRadius="xl"
                    cursor="pointer"
                    onClick={() => setCreateOpen(true)}
                    >
                    <IconButton
                        aria-label="Create post"
                        icon={<AddIcon fontSize="xs" />}
                        variant="solid"
                        colorScheme="teal"
                        size="sm"
                        borderRadius="lg"
                        mx={hover ? 0 : "auto"}
                    />
                    {hover && (
                        <Text ml={4} fontSize="sm" fontWeight={600} color="teal.500">
                        Create Post
                        </Text>
                    )}
                    </Flex>

                    <Link as={RouterLink} to="/settings" _hover={{ textDecoration: "none" }}>
                    <Flex
                        align="center"
                        px={3}
                        py={3}
                        borderRadius="xl"
                        cursor="pointer"
                        _hover={{ bg: itemHoverBg }}
                        transition="background 0.15s ease"
                    >
                        <IconButton
                        aria-label="Settings"
                        icon={<MdOutlineSettings size={22} />}
                        variant="ghost"
                        minW="auto"
                        height="auto"
                        _hover={{ bg: "transparent" }}
                        _active={{ bg: "transparent" }}
                        mx={1}
                        />
                        {hover && (
                        <Text ml={4} fontSize="sm" fontWeight={500}>
                            Settings
                        </Text>
                        )}
                    </Flex>
                    </Link>

                    <Link 
                    as="a" 
                    href="https://product-trust.onrender.com/" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    _hover={{ textDecoration: "none" }}
                    >
                    <Flex
                        align="center"
                        px={3}
                        py={3}
                        borderRadius="xl"
                        cursor="pointer"
                        _hover={{ bg: itemHoverBg }}
                        transition="background 0.15s ease"
                    >
                        <IconButton
                        aria-label="Shopping"
                        icon={<FaShoppingBag size={18} />}
                        variant="ghost"
                        minW="auto"
                        height="auto"
                        _hover={{ bg: "transparent" }}
                        _active={{ bg: "transparent" }}
                        mx={1}
                        />
                        {hover && (
                        <Text ml={4} fontSize="sm" fontWeight={500}>
                            Shopping
                        </Text>
                        )}
                    </Flex>
                    </Link>
                </VStack>
                </Flex>
            </Box>

            {/* Mobile bottom navbar */}
            <Box
                position="fixed"
                bottom={5}
                left="50%"
                transform="translateX(-50%)"
                zIndex={30}
                display={{ base: "flex", md: "none" }}
                width="calc(100% - 32px)"
                maxWidth="420px"
                justifyContent="center"
            >
                <HStack
                width="100%"
                justify="space-between"
                align="center"
                bg={mobileBg}
                backdropFilter="blur(12px)"
                px={3}
                py={2}
                borderRadius="full"
                boxShadow="2xl"
                borderWidth="1px"
                borderColor={mobileBorder}
                spacing={1}
                >
                {/* Home / Profile Trigger */}
                {user ? (
                    <Link 
                    as={RouterLink} 
                    to={`/${user.username}`} 
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    p={2}
                    borderRadius="full"
                    _hover={{ textDecoration: "none" }}
                    _active={{ bg: activeIconBg }}
                    >
                    <Avatar name={user.name} src={user.profilePic} size="xs" />
                    </Link>
                ) : (
                    <Link 
                    as={RouterLink} 
                    to="/" 
                    display="flex"
                    _hover={{ textDecoration: "none" }}
                    >
                    <IconButton 
                        aria-label="Home" 
                        icon={<AiOutlineHome size={20} />} 
                        variant="ghost" 
                        color={mobileColor}
                        borderRadius="full"
                        _hover={{ bg: "transparent" }}
                        _active={{ bg: activeIconBg }}
                    />
                    </Link>
                )}

                {/* Search Trigger */}
                <IconButton
                    aria-label="Search users"
                    icon={<FaSearch size={16} />}
                    variant="ghost"
                    color={mobileColor}
                    borderRadius="full"
                    onClick={() => setSearchOpen(true)}
                    _hover={{ bg: "transparent" }}
                    _active={{ bg: activeIconBg }}
                />

                {/* Reels Link */}
                <Link as={RouterLink} to="/reels" display="flex">
                    <IconButton 
                    aria-label="Reels" 
                    icon={<FaPlay size={16} />} 
                    variant="ghost" 
                    color={mobileColor}
                    borderRadius="full"
                    _hover={{ bg: "transparent" }}
                    _active={{ bg: activeIconBg }}
                    />
                </Link>

                {/* Action / Create Trigger */}
                <IconButton
                    aria-label="Create post"
                    icon={<AddIcon boxSize={3} />}
                    variant="solid"
                    colorScheme="teal"
                    size="sm"
                    borderRadius="full"
                    onClick={() => setCreateOpen(true)}
                    boxShadow="sm"
                />

                {/* Chat Link */}
                <Link as={RouterLink} to="/chat" display="flex">
                    <IconButton 
                    aria-label="Chat" 
                    icon={<BsFillChatQuoteFill size={16} />} 
                    variant="ghost" 
                    color={mobileColor}
                    borderRadius="full"
                    _hover={{ bg: "transparent" }}
                    _active={{ bg: activeIconBg }}
                    />
                </Link>

                {/* Settings Link */}
                <Link as={RouterLink} to="/settings" display="flex">
                    <IconButton 
                    aria-label="Settings" 
                    icon={<MdOutlineSettings size={20} />} 
                    variant="ghost" 
                    color={mobileColor}
                    borderRadius="full"
                    _hover={{ bg: "transparent" }}
                    _active={{ bg: activeIconBg }}
                    />
                </Link>

                {/* External Marketplace Link */}
                <Link 
                    as="a" 
                    href="https://product-trust.onrender.com/" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    display="flex"
                    _hover={{ textDecoration: "none" }}
                >
                    <IconButton 
                    aria-label="Shopping" 
                    icon={<FaShoppingBag size={16} />} 
                    variant="ghost" 
                    color={mobileColor}
                    borderRadius="full"
                    _hover={{ bg: "transparent" }}
                    _active={{ bg: activeIconBg }}
                    />
                </Link>
                </HStack>
            </Box>

            {searchOpen && (
                <Box
                    position="fixed"
                    inset={0}
                    zIndex={50}
                    bg="blackAlpha.600"
                    backdropFilter="blur(4px)"
                    display="flex"
                    alignItems="flex-start"
                    justifyContent="center"
                    pt={{ base: "10vh", md: "15vh" }}
                    px={4}
                    onKeyDown={(e) => e.key === "Escape" && handleCloseSearch()}
                >
                    <Box
                    bg={modalBg}
                    borderWidth="1px"
                    borderColor={modalBorder}
                    p={4}
                    borderRadius="xl"
                    width="100%"
                    maxWidth="540px"
                    boxShadow="2xl"
                    onClick={(e) => e.stopPropagation()} // Prevents accidental closing when clicking modal content
                    >
                    {/* Header Row */}
                    <Flex mb={4} alignItems="center" gap={3}>
                        <InputGroup size="md">
                        <InputLeftElement pointerEvents="none" children={<FaSearch color="gray.400" size={14} />} />
                        <Input
                            placeholder="Search users by name or username..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            autoFocus
                            variant="filled"
                            borderRadius="lg"
                            _focus={{
                            bg: useColorModeValue("white", "gray.800"),
                            borderColor: "teal.500",
                            }}
                        />
                        </InputGroup>
                        <CloseButton onClick={handleCloseSearch} size="lg" borderRadius="full" />
                    </Flex>

                    {/* Results Box */}
                    <Box maxH="360px" overflowY="auto" px={1}>
                        {loading ? (
                        <Flex justify="center" align="center" py={8}>
                            <Spinner color="teal.500" size="md" thickness="3px" />
                        </Flex>
                        ) : results.length ? (
                        <VStack spacing={0} align="stretch">
                            {results.map((u) => (
                            <Flex
                                key={u._id}
                                cursor="pointer"
                                onClick={() => {
                                navigate(`/${u.username}`);
                                handleCloseSearch();
                                }}
                                align="center"
                                p={3}
                                borderRadius="lg"
                                _hover={{ bg: searchRowHoverBg }}
                                transition="background 0.15s ease"
                                borderBottom="1px solid"
                                borderBottomColor={itemDividerColor}
                                _last={{ borderBottom: "none" }}
                            >
                                <Avatar size="sm" name={u.name} src={u.profilePic} mr={3} />
                                <Box minW={0}>
                                <Text fontWeight={600} fontSize="sm" isTruncated>
                                    {u.username}
                                </Text>
                                <Text fontSize="xs" color={secondaryTextColor} isTruncated>
                                    {u.name}
                                </Text>
                                </Box>
                            </Flex>
                            ))}
                        </VStack>
                        ) : query.trim() ? (
                        <Flex direction="column" align="center" justify="center" py={8}>
                            <Text fontSize="sm" color={secondaryTextColor} fontWeight={500}>
                            No users found
                            </Text>
                        </Flex>
                        ) : (
                        <Flex direction="column" align="center" justify="center" py={8}>
                            <Text fontSize="sm" color={secondaryTextColor} fontWeight={500}>
                            Type a name to begin searching
                            </Text>
                        </Flex>
                        )}
                    </Box>
                    </Box>
                </Box>
                )}
        </>
    );
}
