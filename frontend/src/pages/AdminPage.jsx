import { Box, Heading, Stat, StatLabel, StatNumber, SimpleGrid, Table, Thead, Tbody, Tr, Th, Td, Button, useToast, Avatar, Flex, Tabs, TabList, TabPanels, Tab, TabPanel, Select, useMediaQuery, Stack, VStack, HStack, Badge } from "@chakra-ui/react";
import { useEffect, useState } from "react";

export default function AdminPage() {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userFilter, setUserFilter] = useState("all"); // "all", "active", "inactive"
    const toast = useToast();
    const [isMobile] = useMediaQuery("(max-width: 768px)");

    const fetchStats = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/admin/stats`);
            const data = await res.json();
            setStats(data);
        } catch (err) {
            console.error(err);
            toast({ title: "Failed to load stats", status: "error", duration: 3000 });
        }
    };

    const fetchUsers = async () => {
        try {
            const res = await fetch(`/api/admin/users`);
            const data = await res.json();
            setUsers(data);
        } catch (err) {
            console.error(err);
            toast({ title: "Failed to load users", status: "error", duration: 3000 });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
        fetchUsers();
    }, []);

    const resolve = async (id) => {
        try {
            await fetch(`/api/admin/reports/${id}/resolve`, { method: "PATCH" });
            toast({ title: "Report resolved", status: "success", duration: 2000 });
            fetchStats();
        } catch (err) {
            console.error(err);
            toast({ title: "Failed", status: "error", duration: 2000 });
        }
    };

    const getFilteredUsers = () => {
        if (userFilter === "active") {
            return users.filter(u => u.isActive);
        } else if (userFilter === "inactive") {
            return users.filter(u => !u.isActive);
        }
        return users;
    };

    if (loading) return <Box p={4}>Loading...</Box>;

    const filteredUsers = getFilteredUsers();

    // Mobile User Card Component
    const UserCard = ({ user }) => (
        <Box
            bg={user.isActive ? "green.50" : "gray.50"}
            p={4}
            borderRadius="lg"
            borderLeft="4px"
            borderColor={user.isActive ? "green.500" : "gray.300"}
            mb={3}
        >
            <HStack spacing={3} mb={3}>
                <Avatar
                    size="md"
                    src={user.profilePic}
                    name={user.username}
                />
                <VStack align="start" flex="1" spacing={0}>
                    <Heading size="sm">{user.username}</Heading>
                    <Box fontSize="xs" color="gray.600">{user.name}</Box>
                </VStack>
                <Badge colorScheme={user.isActive ? "green" : "gray"}>
                    {user.isActive ? "Active" : "Inactive"}
                </Badge>
            </HStack>
            <VStack align="start" spacing={1} fontSize="xs">
                <Box><strong>Email:</strong> {user.email}</Box>
                <Box><strong>Joined:</strong> {new Date(user.createdAt).toLocaleDateString()}</Box>
            </VStack>
        </Box>
    );

    // Mobile Report Card Component
    const ReportCard = ({ report }) => (
        <Box
            bg={report.resolved ? "gray.50" : "red.50"}
            p={4}
            borderRadius="lg"
            borderLeft="4px"
            borderColor={report.resolved ? "gray.300" : "red.500"}
            mb={3}
        >
            <HStack justify="space-between" mb={2}>
                <Heading size="sm">Report</Heading>
                <Badge colorScheme={report.resolved ? "gray" : "red"}>
                    {report.resolved ? "Resolved" : "Pending"}
                </Badge>
            </HStack>
            <VStack align="start" spacing={2} fontSize="sm">
                <Box><strong>Reporter:</strong> {report.reporter?.username || "-"}</Box>
                <Box><strong>Reported:</strong> {report.reportedUser?.username || "-"}</Box>
                <Box><strong>Reason:</strong> {report.reason || "-"}</Box>
                <Box fontSize="xs" color="gray.600">
                    <strong>Date:</strong> {new Date(report.createdAt).toLocaleString()}
                </Box>
                {!report.resolved && (
                    <Button 
                        size="sm" 
                        colorScheme="red"
                        width="100%"
                        onClick={() => resolve(report._id)}
                    >
                        Resolve
                    </Button>
                )}
            </VStack>
        </Box>
    );

    return (
        <Box p={{ base: 3, md: 6 }} pb={20}>
            <Heading size={isMobile ? "lg" : "md"} mb={6}>Admin Panel</Heading>

            <Tabs variant="soft-rounded" colorScheme="blue">
                <TabList mb={4} overflowX="auto">
                    <Tab fontSize={isMobile ? "sm" : "md"}>Dashboard</Tab>
                    <Tab fontSize={isMobile ? "sm" : "md"}>Users</Tab>
                    <Tab fontSize={isMobile ? "sm" : "md"}>Reports</Tab>
                </TabList>

                <TabPanels>
                    {/* Dashboard Tab */}
                    <TabPanel px={0}>
                        <SimpleGrid columns={{ base: 1, sm: 2, md: 3 }} spacing={{ base: 3, md: 4 }}>
                            <Stat
                                bg="blue.50"
                                p={6}
                                borderRadius="lg"
                                borderLeft="4px"
                                borderColor="blue.500"
                            >
                                <StatLabel>Registered Users</StatLabel>
                                <StatNumber fontSize="3xl" color="blue.600">{stats?.totalUsers ?? 0}</StatNumber>
                            </Stat>
                            <Stat
                                bg="green.50"
                                p={6}
                                borderRadius="lg"
                                borderLeft="4px"
                                borderColor="green.500"
                            >
                                <StatLabel>Online Users</StatLabel>
                                <StatNumber fontSize="3xl" color="green.600">{stats?.onlineUsersCount ?? 0}</StatNumber>
                            </Stat>
                            <Stat
                                bg="purple.50"
                                p={6}
                                borderRadius="lg"
                                borderLeft="4px"
                                borderColor="purple.500"
                            >
                                <StatLabel>Active (7d)</StatLabel>
                                <StatNumber fontSize="3xl" color="purple.600">{stats?.activeUsersCount ?? 0}</StatNumber>
                            </Stat>
                        </SimpleGrid>
                    </TabPanel>

                    {/* Users Tab */}
                    <TabPanel px={0}>
                        <Heading size="sm" mb={4}>All Users</Heading>
                        <Flex 
                            mb={4} 
                            gap={{ base: 2, md: 4 }} 
                            align={{ base: "flex-start", md: "center" }}
                            direction={{ base: "column", md: "row" }}
                        >
                            <Select 
                                width={{ base: "100%", md: "200px" }}
                                value={userFilter} 
                                onChange={(e) => setUserFilter(e.target.value)}
                                size={isMobile ? "sm" : "md"}
                            >
                                <option value="all">All Users</option>
                                <option value="active">Active (7 days)</option>
                                <option value="inactive">Inactive</option>
                            </Select>
                            <Box 
                                fontSize={isMobile ? "xs" : "sm"} 
                                color="gray.600"
                                whiteSpace="nowrap"
                            >
                                Showing {filteredUsers.length} of {users.length} users
                            </Box>
                        </Flex>
                        
                        {isMobile ? (
                            <VStack spacing={0}>
                                {filteredUsers?.map((user) => (
                                    <UserCard key={user._id} user={user} />
                                ))}
                            </VStack>
                        ) : (
                            <Box overflowX="auto">
                                <Table variant="simple">
                                    <Thead>
                                        <Tr>
                                            <Th>Profile</Th>
                                            <Th>Username</Th>
                                            <Th>Full Name</Th>
                                            <Th>Email</Th>
                                            <Th>Joined</Th>
                                            <Th>Status</Th>
                                        </Tr>
                                    </Thead>
                                    <Tbody>
                                        {filteredUsers?.map((user) => (
                                            <Tr 
                                                key={user._id}
                                                bg={user.isActive ? "green.50" : "transparent"}
                                            >
                                                <Td>
                                                    <Avatar
                                                        size="sm"
                                                        src={user.profilePic}
                                                        name={user.username}
                                                    />
                                                </Td>
                                                <Td>{user.username || "-"}</Td>
                                                <Td>{user.name || "-"}</Td>
                                                <Td fontSize="sm">{user.email || "-"}</Td>
                                                <Td>{new Date(user.createdAt).toLocaleDateString()}</Td>
                                                <Td>
                                                    <Box
                                                        px={3}
                                                        py={1}
                                                        borderRadius="full"
                                                        bg={user.isActive ? "green.500" : "gray.500"}
                                                        color="white"
                                                        fontSize="xs"
                                                        fontWeight="bold"
                                                        textAlign="center"
                                                        minWidth="80px"
                                                    >
                                                        {user.isActive ? "Active" : "Inactive"}
                                                    </Box>
                                                </Td>
                                            </Tr>
                                        ))}
                                    </Tbody>
                                </Table>
                            </Box>
                        )}
                    </TabPanel>

                    {/* Reports Tab */}
                    <TabPanel px={0}>
                        <Heading size="sm" mb={4}>Suspicious Reports</Heading>
                        
                        {isMobile ? (
                            <VStack spacing={0}>
                                {stats?.reports?.map((r) => (
                                    <ReportCard key={r._id} report={r} />
                                ))}
                            </VStack>
                        ) : (
                            <Box overflowX="auto">
                                <Table variant="simple">
                                    <Thead>
                                        <Tr>
                                            <Th>Reporter</Th>
                                            <Th>Reported</Th>
                                            <Th>Reason</Th>
                                            <Th>Date</Th>
                                            <Th>Resolved</Th>
                                            <Th>Action</Th>
                                        </Tr>
                                    </Thead>
                                    <Tbody>
                                        {stats?.reports?.map((r) => (
                                            <Tr key={r._id}>
                                                <Td>{r.reporter?.username || "-"}</Td>
                                                <Td>{r.reportedUser?.username || "-"}</Td>
                                                <Td>{r.reason || "-"}</Td>
                                                <Td fontSize="sm">{new Date(r.createdAt).toLocaleString()}</Td>
                                                <Td>{r.resolved ? "Yes" : "No"}</Td>
                                                <Td>
                                                    {!r.resolved && (
                                                        <Button size="sm" onClick={() => resolve(r._id)}>Resolve</Button>
                                                    )}
                                                </Td>
                                            </Tr>
                                        ))}
                                    </Tbody>
                                </Table>
                            </Box>
                        )}
                    </TabPanel>
                </TabPanels>
            </Tabs>
        </Box>
    );
}
