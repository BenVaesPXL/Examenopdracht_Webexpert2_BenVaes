import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import OfflineBanner from '../components/OfflineBanner';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../providers/AuthContext';
import { useToast } from '../providers/ToastContext';
import { getCachedRooms, getCachedReports, updateCachedReportStatus } from '../utils/cachedApi';
import { handleFormError } from '../utils/errorHandling';
import { Room, Report, ReportStatus, User, getUsers } from '../api/api';

const statusOptions: ReportStatus[] = ['Open', 'In Behandeling', 'Opgelost'];
type StatusFilter = ReportStatus | 'All';

const filterOptions: Array<{ label: string; value: StatusFilter }> = [
  { label: 'Open', value: 'Open' },
  { label: 'In behandeling', value: 'In Behandeling' },
  { label: 'Opgelost', value: 'Opgelost' },
  { label: 'All', value: 'All' },
];

export default function ReportOverviewScreen() {
  const navigation = useNavigation();
  const toast = useToast();
  const { currentUser, isCampusbeheer } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingReportId, setUpdatingReportId] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<StatusFilter>('All');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [roomsData, reportsData] = await Promise.all([
          getCachedRooms(),
          getCachedReports(),
        ]);
        const usersData = await getUsers().catch(() => [] as User[]);

        setRooms(roomsData);
        setUsers(usersData);
        setReports(
          [...reportsData].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        );
      } catch (error) {
        const errorToast = handleFormError(error, 'Report Overview');
        toast.showToast(errorToast);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [toast]);

  const roomMap = useMemo(() => {
    return rooms.reduce<Record<string, Room>>((acc, room) => {
      acc[room.id] = room;
      return acc;
    }, {});
  }, [rooms]);

  const userMap = useMemo(() => {
    return users.reduce<Record<string, User>>((acc, user) => {
      acc[user.id] = user;
      return acc;
    }, {});
  }, [users]);

  const summary = useMemo(() => {
    return reports.reduce(
      (acc, report) => {
        acc.total += 1;
        if (report.status === 'Open') acc.open += 1;
        if (report.status === 'In Behandeling') acc.inProgress += 1;
        if (report.status === 'Opgelost') acc.resolved += 1;
        return acc;
      },
      { total: 0, open: 0, inProgress: 0, resolved: 0 }
    );
  }, [reports]);

  const reportsByStatus = useMemo(() => {
    return statusOptions.reduce<Record<ReportStatus, Report[]>>((acc, status) => {
      acc[status] = reports
        .filter(report => report.status === status)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return acc;
    }, {
      Open: [],
      'In Behandeling': [],
      Opgelost: [],
    });
  }, [reports]);

  const visibleStatuses = selectedFilter === 'All' ? statusOptions : [selectedFilter];

  const handleStatusChange = async (reportId: string, status: ReportStatus) => {
    setUpdatingReportId(reportId);

    try {
      const updatedReport = await updateCachedReportStatus(reportId, status);
      setReports(prev =>
        prev
          .map(report => (report.id === reportId ? updatedReport : report))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      );
      toast.showSuccess('Report updated', `Marked as ${status}.`);
    } catch (error) {
      const errorToast = handleFormError(error, 'Update Report');
      toast.showToast(errorToast);
    } finally {
      setUpdatingReportId(null);
    }
  };

  const formatDate = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString('nl-BE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const renderReportCard = (report: Report) => {
    const room = roomMap[report.roomId];
    const isSaving = updatingReportId === report.id;

    return (
      <View key={report.id ?? `${report.roomId}-${report.createdAt}`} style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>{room ? room.name : report.roomId}</Text>
            <Text style={styles.cardMeta}>
              {room ? `${room.id} · Floor ${room.floor}` : `Room ${report.roomId}`}
            </Text>
          </View>
          <View style={[styles.statusBadge, statusBadgeStyles[report.status] || styles.statusBadgeNeutral]}>
            <Text style={styles.statusBadgeText}>{report.status}</Text>
          </View>
        </View>

        <Text style={styles.reportType}>{report.type}</Text>
        <Text style={styles.description}>{report.description}</Text>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Submitted</Text>
          <Text style={styles.metaValue}>{formatDate(report.createdAt)}</Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Reporter</Text>
          <Text style={styles.metaValue}>{userMap[report.userId]?.name || report.userId}</Text>
        </View>

        <View style={styles.statusRow}>
          {statusOptions.map(status => {
            const selected = report.status === status;

            return (
              <TouchableOpacity
                key={status}
                style={[
                  styles.statusButton,
                  selected && styles.statusButtonSelected,
                  isSaving && styles.statusButtonDisabled,
                ]}
                onPress={() => report.id && !isSaving && handleStatusChange(report.id, status)}
                disabled={isSaving || !report.id}
              >
                <Text style={[styles.statusButtonText, selected && styles.statusButtonTextSelected]}>
                  {status}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  if (!isCampusbeheer) {
    return (
      <SafeAreaView style={styles.container}>
        <OfflineBanner />
        <View style={styles.content}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>← BACK</Text>
          </TouchableOpacity>
          <View style={styles.deniedCard}>
            <Text style={styles.deniedTitle}>Access denied</Text>
            <Text style={styles.deniedText}>
              Only campusbeheer can view and manage report submissions.
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <OfflineBanner />
        <LoadingSpinner text="Loading submissions..." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <OfflineBanner />
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← BACK</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.title}>Submissions</Text>
          <Text style={styles.subtitle}>
            Review report submissions and update their status from this campusbeheer overview.
          </Text>
        </View>

        <View style={styles.summaryGrid}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{summary.total}</Text>
            <Text style={styles.summaryLabel}>Total</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{summary.open}</Text>
            <Text style={styles.summaryLabel}>Open</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{summary.inProgress}</Text>
            <Text style={styles.summaryLabel}>In progress</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{summary.resolved}</Text>
            <Text style={styles.summaryLabel}>Resolved</Text>
          </View>
        </View>

        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Filter by status</Text>
          <View style={styles.filterRow}>
            {filterOptions.map(option => {
              const isSelected = selectedFilter === option.value;

              return (
                <TouchableOpacity
                  key={option.value}
                  style={[styles.filterChip, isSelected && styles.filterChipSelected]}
                  onPress={() => setSelectedFilter(option.value)}
                >
                  <Text style={[styles.filterChipText, isSelected && styles.filterChipTextSelected]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {reports.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No submissions yet</Text>
            <Text style={styles.emptyText}>Submitted reports will appear here once students create them.</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {visibleStatuses.map(status => {
              const items = reportsByStatus[status];

              if (items.length === 0) {
                return null;
              }

              return (
                <View key={status} style={styles.statusGroup}>
                  <View style={styles.statusGroupHeader}>
                    <Text style={styles.statusGroupTitle}>{status}</Text>
                    <Text style={styles.statusGroupCount}>{items.length}</Text>
                  </View>
                  <View style={styles.statusGroupList}>
                    {items.map(renderReportCard)}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>Signed in as {currentUser?.name || 'Unknown user'}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const statusBadgeStyles: Record<ReportStatus, object> = {
  Open: { backgroundColor: 'rgba(244, 67, 54, 0.15)' },
  'In Behandeling': { backgroundColor: 'rgba(230, 195, 100, 0.15)' },
  Opgelost: { backgroundColor: 'rgba(76, 175, 80, 0.15)' },
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#131313',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 24,
    gap: 16,
  },
  backButton: {
    alignSelf: 'flex-start',
    padding: 8,
  },
  backButtonText: {
    color: '#e6c364',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1.2,
  },
  header: {
    gap: 8,
  },
  title: {
    color: '#e5e2e1',
    fontSize: 28,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#d0c5b2',
    fontSize: 14,
    lineHeight: 20,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  summaryCard: {
    flexGrow: 1,
    flexBasis: '46%',
    backgroundColor: '#1c1b1b',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#353535',
    padding: 16,
    gap: 4,
  },
  summaryValue: {
    color: '#e5e2e1',
    fontSize: 24,
    fontWeight: 'bold',
  },
  summaryLabel: {
    color: '#8f8778',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  list: {
    gap: 16,
  },
  filterSection: {
    gap: 10,
  },
  filterLabel: {
    color: '#8f8778',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#353535',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#161515',
  },
  filterChipSelected: {
    borderColor: '#e6c364',
    backgroundColor: 'rgba(230, 195, 100, 0.12)',
  },
  filterChipText: {
    color: '#d0c5b2',
    fontSize: 12,
    fontWeight: 'bold',
  },
  filterChipTextSelected: {
    color: '#e6c364',
  },
  statusGroup: {
    gap: 12,
  },
  statusGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusGroupTitle: {
    color: '#e5e2e1',
    fontSize: 18,
    fontWeight: 'bold',
  },
  statusGroupCount: {
    color: '#8f8778',
    fontSize: 12,
    fontWeight: 'bold',
  },
  statusGroupList: {
    gap: 16,
  },
  card: {
    backgroundColor: '#1c1b1b',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#353535',
    padding: 16,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    alignItems: 'flex-start',
  },
  cardTitle: {
    color: '#e5e2e1',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cardMeta: {
    color: '#8f8778',
    fontSize: 12,
    marginTop: 4,
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusBadgeNeutral: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  statusBadgeText: {
    color: '#e5e2e1',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  reportType: {
    color: '#e6c364',
    fontSize: 13,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  description: {
    color: '#d0c5b2',
    fontSize: 14,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  metaLabel: {
    color: '#8f8778',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  metaValue: {
    color: '#e5e2e1',
    fontSize: 12,
    fontWeight: 'bold',
  },
  statusRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  statusButton: {
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#353535',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#161515',
  },
  statusButtonSelected: {
    borderColor: '#e6c364',
    backgroundColor: 'rgba(230, 195, 100, 0.12)',
  },
  statusButtonDisabled: {
    opacity: 0.6,
  },
  statusButtonText: {
    color: '#d0c5b2',
    fontSize: 12,
    fontWeight: 'bold',
  },
  statusButtonTextSelected: {
    color: '#e6c364',
  },
  emptyCard: {
    backgroundColor: '#1c1b1b',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#353535',
    padding: 20,
    gap: 8,
  },
  emptyTitle: {
    color: '#e5e2e1',
    fontSize: 18,
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#d0c5b2',
    fontSize: 14,
    lineHeight: 20,
  },
  deniedCard: {
    backgroundColor: '#1c1b1b',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#7a2e2e',
    padding: 20,
    gap: 8,
  },
  deniedTitle: {
    color: '#ff8f8f',
    fontSize: 20,
    fontWeight: 'bold',
  },
  deniedText: {
    color: '#d0c5b2',
    fontSize: 14,
    lineHeight: 20,
  },
  footer: {
    paddingTop: 8,
    paddingBottom: 24,
  },
  footerText: {
    color: '#8f8778',
    fontSize: 12,
    textAlign: 'center',
  },
});

