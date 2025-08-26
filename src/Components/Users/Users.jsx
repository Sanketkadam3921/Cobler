import React, { useEffect, useState } from "react";
import {
    Card,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Typography,
    IconButton,
    useMediaQuery,
    List,
    ListItem,
    ListItemText,
    Chip,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { useTheme } from "@mui/material/styles";

const Users = () => {
    const [users, setUsers] = useState([]);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

    // Load from localStorage
    useEffect(() => {
        const storedRequests =
            JSON.parse(localStorage.getItem("repairRequests")) || [];
        setUsers(storedRequests);
    }, []);

    // Delete from localStorage + UI
    const handleDelete = (id) => {
        const updated = users.filter((u) => u.id !== id);
        setUsers(updated);
        localStorage.setItem("repairRequests", JSON.stringify(updated));
    };

    return (
        <Card
            sx={{
                p: 3,
                borderRadius: 3,
                boxShadow: 3,
                backgroundColor: "#fff",
            }}
        >
            <Typography variant="h6" gutterBottom>
                Users List
            </Typography>

            {/* ✅ Desktop/Table View */}
            {!isMobile ? (
                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>ID</TableCell>
                                <TableCell>Customer Name</TableCell>
                                <TableCell>Phone</TableCell>
                                <TableCell>Brand</TableCell>
                                <TableCell>Model</TableCell>
                                <TableCell>Issue</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Submitted Date</TableCell>
                                <TableCell align="center">Action</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {users.map((u) => (
                                <TableRow key={u.id}>
                                    <TableCell>{u.id}</TableCell>
                                    <TableCell>{u.customerName}</TableCell>
                                    <TableCell>{u.phone}</TableCell>
                                    <TableCell>{u.brand}</TableCell>
                                    <TableCell>{u.model}</TableCell>
                                    <TableCell>{u.issue}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={u.status}
                                            color={
                                                u.status === "visited"
                                                    ? "success" // green
                                                    : u.status === "not-visited"
                                                        ? "error"   // red
                                                        : "default" // fallback
                                            }
                                            size="small"
                                        />

                                    </TableCell>
                                    <TableCell>{u.submittedDate}</TableCell>
                                    <TableCell align="center">

                                        <IconButton
                                            color="error"
                                            onClick={() => handleDelete(u.id)}
                                        >
                                            <DeleteIcon />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {users.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={9} align="center">
                                        No repair requests yet.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            ) : (
                /* ✅ Mobile/List View */
                <List>
                    {users.length > 0 ? (
                        users.map((u) => (
                            <ListItem
                                key={u.id}
                                sx={{
                                    mb: 2,
                                    p: 2,
                                    border: "1px solid #ddd",
                                    borderRadius: 2,
                                }}
                                secondaryAction={
                                    <>

                                        <IconButton
                                            color="error"
                                            onClick={() => handleDelete(u.id)}
                                        >
                                            <DeleteIcon />
                                        </IconButton>
                                    </>
                                }
                            >
                                <ListItemText
                                    primary={`${u.customerName} (${u.phone})`}
                                    secondary={
                                        <>
                                            <Typography variant="body2">
                                                <strong>Brand:</strong> {u.brand} | <strong>Model:</strong>{" "}
                                                {u.model}
                                            </Typography>
                                            <Typography variant="body2">
                                                <strong>Issue:</strong> {u.issue}
                                            </Typography>
                                            <Typography variant="body2">
                                                <strong>Status:</strong>{" "}
                                                <Chip
                                                    label={u.status}
                                                    color={
                                                        u.status === "visited"
                                                            ? "success" // green
                                                            : u.status === "not-visited"
                                                                ? "error"   // red
                                                                : "default" // fallback
                                                    }
                                                    size="small"
                                                />

                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                Submitted: {u.submittedDate}
                                            </Typography>
                                        </>
                                    }
                                />
                            </ListItem>
                        ))
                    ) : (
                        <Typography align="center" color="text.secondary">
                            No repair requests yet.
                        </Typography>
                    )}
                </List>
            )}
        </Card>
    );
};

export default Users;
