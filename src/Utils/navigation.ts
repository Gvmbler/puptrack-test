import { useRouter } from 'expo-router';

export const useReportNavigation = () => {
  const router = useRouter();

  const navigateToReport = (reportId: string | number) => {
    // Use relative path for consistent navigation
    router.push(`/report/${reportId}`);
  };

  const navigateToReportCreation = () => {
    router.push('/ReportMissingPet');
  };

  return {
    navigateToReport,
    navigateToReportCreation
  };
};
