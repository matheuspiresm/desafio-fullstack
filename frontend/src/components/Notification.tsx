interface NotificationProps {
  message: string;
  type: 'success' | 'error';
}

export function Notification({ message, type }: NotificationProps) {
  const isSuccess = type === 'success';

  const baseClasses = "px-4 py-3 rounded-lg mb-6 shadow-lg flex items-center";
  const successClasses = "bg-green-100 border border-green-400 text-green-700";
  const errorClasses = "bg-red-100 border border-red-400 text-red-700";

  return (
    <div className={`${baseClasses} ${isSuccess ? successClasses : errorClasses}`}>
      {isSuccess ? (
        <svg className="w-6 h-6 mr-2 text-green-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
      ) : (
        <svg className="w-6 h-6 mr-2 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
      )}
       <span>{message}</span>
    </div>
  );
}
