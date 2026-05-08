import React, { useState, useEffect } from 'react';
import { FaSearch, FaTrash, FaEye, FaUser, FaPhone, FaMapMarkerAlt, FaEllipsisV, FaSort, FaSortUp, FaSortDown, FaTimes } from 'react-icons/fa';
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';
import {
    getAllUsersAsync,
    deleteUserByIdAsync,
    updateUserRoleAsync,
    getUserByIdAsync
} from '../store/slices/authSlice';
import Pagination from '../components/Pagination';

const DashUsers = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
    const [selectedUser, setSelectedUser] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const dispatch = useDispatch();
    const authState = useSelector(state => state.auth);

    // Extract users and pagination from Redux store
    const users = authState.users || [];
    const pagination = authState.paginationData || {
        pageNumber: 1,
        pageSize: 10,
        totalCount: 0
    };

    // Fetch users on component mount and when parameters change
    useEffect(() => {
        const params = {
            pageNumber: currentPage,
            pageSize: pageSize,
            ...(searchTerm && { searchTerm }),
            ...(roleFilter !== 'all' && { role: roleFilter })
        };

        dispatch(getAllUsersAsync({
            token: authState.token,
            params
        }));
    }, [authState.token, currentPage, pageSize, searchTerm, roleFilter]);

    // Filter users (client-side for current page)
    const filteredUsers = users.filter(user => {
        const matchesSearch = searchTerm ?
            `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase()) :
            true;

        const matchesRole = roleFilter !== 'all' ?
            user.userRole === roleFilter :
            true;

        return matchesSearch && matchesRole;
    });

    // Sorting logic
    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const sortedUsers = [...filteredUsers].sort((a, b) => {
        if (sortConfig.key === 'name') {
            const nameA = `${a.firstName} ${a.lastName}`;
            const nameB = `${b.firstName} ${b.lastName}`;
            return sortConfig.direction === 'asc' ?
                nameA.localeCompare(nameB) :
                nameB.localeCompare(nameA);
        }

        return sortConfig.direction === 'asc' ?
            a[sortConfig.key] - b[sortConfig.key] :
            b[sortConfig.key] - a[sortConfig.key];
    });

    // Get primary phone number
    const getPrimaryPhone = (phoneNumbers) => {
        if (!phoneNumbers || phoneNumbers.length === 0) return 'لا يوجد';
        const primary = phoneNumbers.find(phone => phone.isPrimary);
        return primary ? primary.number : phoneNumbers[0].number;
    };

    // Get primary address
    const getPrimaryAddress = (addresses) => {
        if (!addresses || addresses.length === 0) return 'لا يوجد';
        const primary = addresses.find(address => address.isPrimary);
        if (primary) {
            return `${primary.city}, ${primary.country}`;
        }
        return `${addresses[0].city}, ${addresses[0].country}`;
    };

    // View user details
    const viewUserDetails = (user) => {
        // Fetch full user details from API
        dispatch(getUserByIdAsync({
            token: authState.token,
            id: user.id
        })).then(() => {
            setSelectedUser(user);
            setShowDetailsModal(true);
        });
    };

    // Confirm delete
    const confirmDelete = (user) => {
        setSelectedUser(user);
        setShowDeleteModal(true);
    };

    // Delete user
    const deleteUser = () => {
        if (selectedUser) {
            dispatch(deleteUserByIdAsync({
                token: authState.token,
                id: selectedUser.id
            })).then(() => {
                // If we're on the last page with only one user, go to previous page
                if (users.length === 1 && currentPage > 1) {
                    setCurrentPage(currentPage - 1);
                } else {
                    // Refetch current page
                    dispatch(getAllUsersAsync({
                        token: authState.token,
                        params: {
                            pageNumber: currentPage,
                            pageSize
                        }
                    }));
                }
                setShowDeleteModal(false);
            });
        }
    };

    // Update user role function
    const updateUserRole = (userId, newRole) => {
        dispatch(updateUserRoleAsync({
            token: authState.token,
            params: { userId, newRole }
        })).then(() => {
            // Refetch current page
            dispatch(getAllUsersAsync({
                token: authState.token,
                params: {
                    pageNumber: currentPage,
                    pageSize
                }
            }));
        });
    };


    // Role badge style - updated to use numbers
    const getRoleBadge = (role) => {
        if (role === "Admin") { // Admin
            return "bg-primary-100 text-primary-800";
        }
        return "bg-light-100 text-light-700"; // User
    };

    // Role display text
    const getRoleText = (role) => {
        return role === 1 ? "مدير" : "مستخدم";
    };

    // Handle page change
    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= Math.ceil(pagination.totalCount / pageSize)) {
            setCurrentPage(newPage);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Calculate total pages
    const totalPages = Math.ceil(pagination.totalCount / pageSize);

    return (
        <div className="p-6 bg-light-50 min-h-screen">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-light-900">إدارة المستخدمين</h1>
            </div>

            {/* Search and Filters */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1">
                        <input
                            type="text"
                            placeholder="ابحث عن مستخدم بالاسم أو البريد..."
                            className="w-full pr-10 pl-4 py-2 border border-light-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <FaSearch className="absolute right-3 top-3 text-light-500" />
                    </div>

                    <div>
                        <select
                            className="w-full px-4 py-2 border border-light-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                        >
                            <option value="all">جميع الأدوار</option>
                            <option value="Admin">مدير</option>
                            <option value="User">مستخدم</option>
                        </select>
                    </div>

                    <div>
                        <select
                            className="w-full px-4 py-2 border border-light-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            value={pageSize}
                            onChange={(e) => setPageSize(Number(e.target.value))}
                        >
                            <option value="5">5 لكل صفحة</option>
                            <option value="10">10 لكل صفحة</option>
                            <option value="20">20 لكل صفحة</option>
                            <option value="50">50 لكل صفحة</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Loading state */}
            {authState.isLoading && (
                <div className="flex justify-center my-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
                </div>
            )}

            {/* Users Table */}
            {!authState.isLoading && (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-light-100 border-b border-light-200">
                                <tr>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">#</th>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">الصورة</th>
                                    <th
                                        className="py-3 px-4 text-start font-semibold text-light-700 cursor-pointer"
                                        onClick={() => handleSort('name')}
                                    >
                                        <div className="flex items-center justify-start gap-1">
                                            الاسم
                                            {sortConfig.key === 'name' ? (
                                                sortConfig.direction === 'asc' ? <FaSortUp /> : <FaSortDown />
                                            ) : <FaSort className="text-light-400" />}
                                        </div>
                                    </th>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">
                                        الدور
                                    </th>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">
                                        الهاتف
                                    </th>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">
                                        العنوان
                                    </th>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedUsers.length > 0 ? (
                                    sortedUsers.map((user, index) => (
                                        <tr key={user.id} className="border-b border-light-200 hover:bg-light-50">
                                            <td className="py-3 px-4 text-light-600">{(currentPage - 1) * pageSize + index + 1}</td>
                                            <td className="py-3 px-4">
                                                <div className="bg-light-200 border-2 border-dashed rounded-xl w-12 h-12 flex items-center justify-center">
                                                    <FaUser className="text-light-500" />
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="font-medium text-light-800">{user.firstName} {user.lastName}</div>
                                                <div className="text-sm text-light-500">{user.email}</div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <select
                                                    value={user.userRole == "Admin" ? 1 : 0}
                                                    onChange={(e) => updateUserRole(user.id, parseInt(e.target.value))}
                                                    className={`px-2 py-1  rounded-full text-xs font-medium ${getRoleBadge(user.userRole)}`}
                                                >
                                                    <option value={1}>مدير</option>
                                                    <option value={0}>مستخدم</option>
                                                </select>
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-1 text-light-700">
                                                    <FaPhone className="text-light-500" />
                                                    {getPrimaryPhone(user.phoneNumbers)}
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-1 text-light-700">
                                                    <FaMapMarkerAlt className="text-light-500" />
                                                    {getPrimaryAddress(user.addresses)}
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="flex justify-start gap-2">
                                                    <button
                                                        onClick={() => viewUserDetails(user)}
                                                        className="p-2 text-light-500 hover:text-primary-600"
                                                        title="عرض التفاصيل"
                                                    >
                                                        <FaEye />
                                                    </button>
                                                    {/* <button
                                                        onClick={() => confirmDelete(user)}
                                                        className="p-2 text-light-500 hover:text-danger-600"
                                                        title="حذف"
                                                    >
                                                        <FaTrash />
                                                    </button> */}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="9" className="py-8 text-center text-light-500">
                                            لا يوجد مستخدمون متطابقون مع معايير البحث
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {pagination.totalCount > 0 && (
                        <div className="flex justify-between items-center p-4 border-t border-light-200">
                            <div className="text-light-600">
                                عرض {((currentPage - 1) * pageSize) + 1} - {Math.min(currentPage * pageSize, pagination.totalCount)}
                                من {pagination.totalCount} مستخدم
                            </div>

                            <div className="flex items-center gap-2">
                                <Pagination
                                    currentPage={currentPage}
                                    totalPages={totalPages}
                                    onPageChange={handlePageChange}
                                    maxVisiblePages={3}
                                />
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* User Details Modal */}
            {showDetailsModal && selectedUser && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl">
                        <div className="p-6 border-b border-light-200 flex justify-between items-center">
                            <h3 className="text-xl font-bold text-light-800">تفاصيل المستخدم</h3>
                            <button
                                onClick={() => setShowDetailsModal(false)}
                                className="text-light-500 hover:text-light-700"
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <div className="p-6">
                            <div className="flex flex-col md:flex-row gap-6 mb-6">
                                <div className="bg-light-200 border-2 border-dashed rounded-xl w-24 h-24 flex items-center justify-center">
                                    <FaUser className="text-light-500 text-3xl" />
                                </div>

                                <div>
                                    <h4 className="text-2xl font-bold text-light-800 mb-2">
                                        {selectedUser.firstName} {selectedUser.lastName}
                                    </h4>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-light-600">البريد الإلكتروني:</span>
                                        <span className="font-medium">{selectedUser.email}</span>
                                    </div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-light-600">الدور:</span>
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleBadge(selectedUser.userRole)}`}>
                                            {getRoleText(selectedUser.userRole)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Phone Numbers */}
                                <div className="bg-light-50 rounded-lg p-4">
                                    <h5 className="font-bold text-light-800 mb-3 flex items-center gap-2">
                                        <FaPhone className="text-primary-600" />
                                        أرقام الهاتف
                                    </h5>
                                    <ul className="space-y-2">
                                        {selectedUser.phoneNumbers?.map((phone, index) => (
                                            <li key={index} className="flex items-center gap-2">
                                                <span className="font-medium">{phone.number}</span>
                                                {phone.isPrimary && (
                                                    <span className="bg-success-100 text-success-800 text-xs px-2 py-1 rounded-full">
                                                        أساسي
                                                    </span>
                                                )}
                                            </li>
                                        )) || <li className="text-light-500">لا توجد أرقام هاتف</li>}
                                    </ul>
                                </div>

                                {/* Addresses */}
                                <div className="bg-light-50 rounded-lg p-4">
                                    <h5 className="font-bold text-light-800 mb-3 flex items-center gap-2">
                                        <FaMapMarkerAlt className="text-primary-600" />
                                        العناوين
                                    </h5>
                                    <ul className="space-y-3">
                                        {selectedUser.addresses?.map((address, index) => (
                                            <li key={index} className='flex gap-2 justify-start items-center'>
                                                <div className="font-medium">
                                                    {address.street}, {address.city}, {address.country}
                                                </div>
                                                {address.isPrimary && (
                                                    <span className=" bg-success-100 text-success-800 text-xs px-2 py-1 rounded-full">
                                                        أساسي
                                                    </span>
                                                )}
                                            </li>
                                        )) || <li className="text-light-500">لا توجد عناوين</li>}
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t border-light-200 flex justify-start gap-3">
                            <button
                                onClick={() => setShowDetailsModal(false)}
                                className="px-4 py-2 border border-light-300 rounded-lg text-light-700 hover:bg-light-100"
                            >
                                إغلاق
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && selectedUser && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
                        <div className="p-6 border-b border-light-200">
                            <h3 className="text-xl font-bold text-light-800">تأكيد الحذف</h3>
                        </div>

                        <div className="p-6">
                            <p className="text-light-700 mb-4">
                                هل أنت متأكد من رغبتك في حذف المستخدم <span className="font-bold">{selectedUser.firstName} {selectedUser.lastName}</span>؟
                            </p>
                            <p className="text-light-500 text-sm">
                                سيتم حذف جميع البيانات المرتبطة بهذا المستخدم ولا يمكن التراجع عن هذه العملية.
                            </p>
                        </div>

                        <div className="p-6 border-t border-light-200 flex justify-start gap-3">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="px-4 py-2 border border-light-300 rounded-lg text-light-700 hover:bg-light-100"
                            >
                                إلغاء
                            </button>
                            <button
                                onClick={deleteUser}
                                className="px-4 py-2 bg-danger-500 text-white rounded-lg hover:bg-danger-600"
                            >
                                حذف المستخدم
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashUsers;