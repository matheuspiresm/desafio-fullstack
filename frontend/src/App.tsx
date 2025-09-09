import { useState, useEffect } from "react";
import axios from "axios";
import { Notification } from "./components/Notification";

interface User {
  id: number;
  nome: string;
  email: string;
  phone: number | string;
}

const formatPhoneNumber = (phone: number | string): string => {
  const phoneStr = String(phone).replace(/\D/g, '');

  if (phoneStr.length < 10) {
    return String(phone);
  }

  if (phoneStr.length === 10) {
    return `(${phoneStr.slice(0, 3)}) ${phoneStr.slice(3, 6)}-${phoneStr.slice(6, 10)}`;
  }
  if (phoneStr.length === 11) {
    return `(${phoneStr.slice(0, 3)}) ${phoneStr.slice(3, 7)}-${phoneStr.slice(7, 11)}`;
  }

  return String(phone);
};

export default function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [isClearing, setIsClearing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const usersPerPage = 10;

  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

  const backendApiUrl = `${apiBaseUrl}/execute`;
  const clearApiUrl = `${apiBaseUrl}/clear`;

  useEffect(() => {
    const storedUsers = localStorage.getItem('app_users');
    if (storedUsers) {
      setUsers(JSON.parse(storedUsers));
    }
  }, []);

  const handleExecute = async () => {
    setIsExecuting(true);
    setError(null);
    setSuccessMessage(null);
    setUsers([]);
    setCurrentPage(1);

    try {
      const response = await axios.post(backendApiUrl);
      setUsers(response.data);
      localStorage.setItem('app_users', JSON.stringify(response.data));
      setSuccessMessage("Data loaded successfully!");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError("Failed to fetch and process the data. Check the terminal logs.");
      console.error(err);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleClear = async () => {
    setIsClearing(true);
    setError(null);
    setSuccessMessage(null);

    try {
      await axios.post(clearApiUrl);
      setUsers([]);
      setCurrentPage(1);
      localStorage.removeItem('app_users');
      setSuccessMessage("Data cleared successfully!");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError("Failed to clear data. Check the /clear endpoint on the backend.");
      console.error(err);
    } finally {
      setIsClearing(false);
    }
  };

  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = users.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(users.length / usersPerPage);

  const paginate = (pageNumber: number) => {
    if (pageNumber > 0 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const getMobilePageNumbers = (): number[] => {
      const pageNumbers = new Set<number>();
      if (currentPage === 1) {
        pageNumbers.add(1);
        if (totalPages > 1) {
          pageNumbers.add(2);
        }
      } else {
        pageNumbers.add(currentPage - 1);
        pageNumbers.add(currentPage);
      }
      return Array.from(pageNumbers).sort((a, b) => a - b);
    };

    const PageButton = ({ page }: { page: number }) => {
      return (
        <button
          key={page}
          onClick={() => paginate(page)}
          className={`px-4 py-2 rounded-lg font-semibold transition-colors ${currentPage === page
              ? 'bg-blue-200 text-white'
              : 'bg-blue-400 hover:bg-blue-300'
            }`}
        >
          {page}
        </button>
      );
    };

    return (
      <div className="flex flex-wrap justify-center items-center mt-8 gap-2">
        <button
          onClick={() => paginate(currentPage - 1)}
          disabled={currentPage === 1 || isExecuting || isClearing}
          className="px-4 py-2 rounded-lg font-semibold bg-blue-400 hover:bg-blue-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Previous
        </button>

        <div className="flex sm:hidden gap-2">
          {getMobilePageNumbers().map(p => <PageButton key={p} page={p} />)}
        </div>

        <div className="hidden sm:flex flex-wrap justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(number => (
            <PageButton key={number} page={number} />
          ))}
        </div>

        <button
          onClick={() => paginate(currentPage + 1)}
          disabled={currentPage === totalPages || isExecuting || isClearing}
          className="px-4 py-2 rounded-lg font-semibold bg-blue-400 hover:bg-blue-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Next
        </button>
      </div>
    );
  };

  return (
    <div className="bg-blue-500 text-white min-h-screen p-4 sm:p-10 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="mb-10 p-6 bg-blue-400 rounded-2xl shadow-lg flex flex-col sm:flex-row justify-between items-center">
          <h1 className="text-3xl sm:text-4xl font-bold mb-4 sm:mb-0 text-white text-center sm:text-left">
            Fullstack Challenge
          </h1>
          <div className="flex flex-col sm:flex-row w-full sm:w-auto space-y-2 sm:space-y-0 sm:space-x-4 mt-4 sm:mt-0">
            <button
              onClick={handleExecute}
              disabled={isExecuting || isClearing}
              className="px-6 py-2 rounded-xl font-semibold text-white 
                bg-green-200 hover:bg-green-300 
                transition-transform transform hover:scale-105 shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isExecuting ? "Executing..." : "Execute"}
            </button>
            <button
              onClick={handleClear}
              disabled={isExecuting || isClearing}
              className="px-6 py-2 rounded-xl font-semibold text-white 
                bg-red-200 hover:bg-red-300 
                transition-transform transform hover:scale-105 shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isClearing ? "Clearing..." : "Clear"}
            </button>
          </div>
        </header>

        {successMessage && <Notification message={successMessage} type="success" />}
        {error && <Notification message={error} type="error" />}

        <main className="bg-blue-400 rounded-2xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left table-auto">
              <thead className="bg-blue-200">
                <tr>
                  <th className="px-3 py-3 sm:p-4 pl-4 sm:pl-6 text-xs sm:text-sm font-semibold text-gray-100 uppercase tracking-wider">ID</th>
                  <th className="px-3 py-3 sm:p-4 text-xs sm:text-sm font-semibold text-gray-100 uppercase tracking-wider">Name</th>
                  <th className="px-3 py-3 sm:p-4 text-xs sm:text-sm font-semibold text-gray-100 uppercase tracking-wider">Email</th>
                  <th className="px-3 py-3 sm:p-4 text-xs sm:text-sm font-semibold text-gray-100 uppercase tracking-wider">Phone</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-400">
                {currentUsers.length > 0 ? (
                  currentUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="hover:bg-blue-300 transition-colors duration-200"
                    >
                      <td className="px-3 py-3 sm:p-4 pl-4 sm:pl-6 text-sm sm:text-base whitespace-nowrap">{`#${user.id}`}</td>
                      <td className="px-3 py-3 sm:p-4 text-sm sm:text-base whitespace-nowrap">{user.nome}</td>
                      <td className="px-3 py-3 sm:p-4 text-sm sm:text-base whitespace-nowrap">{user.email}</td>
                      <td className="px-3 py-3 sm:p-4 text-sm sm:text-base whitespace-nowrap">{formatPhoneNumber(user.phone)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="text-center p-16 text-gray-200">
                      {isExecuting || isClearing
                        ? "Loading Data..."
                        : 'No users registered.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </main>

        {renderPagination()}

      </div>
    </div>
  );
}

