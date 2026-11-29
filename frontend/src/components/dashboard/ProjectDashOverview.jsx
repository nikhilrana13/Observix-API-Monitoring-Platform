import React, { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { BsGraphUpArrow } from 'react-icons/bs'
import { BiErrorCircle, BiTimer } from 'react-icons/bi'
import { FaRegCircleCheck } from 'react-icons/fa6'
import { useGetDashboardStatsQuery } from '@/redux/api/DashboardApi'
import { getSocket } from '@/config/socket'
import {
  formatLatency,
  formatSuccessRate,
  normalizeLatency,
  normalizeRequests
} from '@/utils/Formaters'
import StatsCard from './StatsCard'
import StatsCardShimmer from './StatsCardShimmer'
import DashboardError from './DashboardError'
import ChartShimmer from '../chatbot/ChartShimmer'
import RequestsGraph from './RequestsGraph'
import LatencyGraph from './LatencyGraph'
import ErrorDistributionShimmer from './ErrorDistributionShimmer'
import ErrorDistributionCard from './ErrorDistributionCard'
import TopEndpointsShimmer from './TopEndPointShimmer'
import TopEndpointsCard from './TopEndPointsCard'

const PROJECT_ID_PATTERN = /^[a-f\d]{24}$/i
const hourFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  hourCycle: 'h23'
})

const createLiveState = (dashboardData, projectSession) => ({
  dashboardData,
  projectSession,
  requestCount: 0,
  serverErrorCount: 0,
  errorCount: 0,
  latencyTotal: 0,
  latencyCount: 0,
  requestsByHour: {},
  latencyByHour: {},
  errorsByStatus: {},
  endpoints: null
})

const ProjectDashOverview = () => {
  const { projectId: requestedProjectId } = useParams()
  const projectId = PROJECT_ID_PATTERN.test(requestedProjectId || '')
    ? requestedProjectId.toLowerCase()
    : null
  const projectSession = useMemo(() => ({ projectId }), [projectId])
  const statsQuery = useGetDashboardStatsQuery(projectId, {
    skip: !projectId
  })
  const dashboardData = statsQuery.currentData?.data
  const [liveState, setLiveState] = useState(null)
  const currentLiveState =
    liveState?.projectSession === projectSession &&
    liveState?.dashboardData === dashboardData
      ? liveState
      : createLiveState(dashboardData, projectSession)

  useEffect(() => {
    if (!projectId) return undefined

    const socket = getSocket()
    const updateLiveState = updater => {
      setLiveState(previous => {
        const current =
          previous?.projectSession === projectSession &&
          previous?.dashboardData === dashboardData
            ? previous
            : createLiveState(dashboardData, projectSession)
        return updater(current)
      })
    }

    const handleApiLog = log => {
      if (
        String(log?.projectId || '') !== projectId ||
        !log?.endpoint ||
        log.endpoint.includes('/api/analytics')
      ) {
        return
      }

      const statusCode = Number(log.statusCode)
      if (!Number.isFinite(statusCode)) return

      const responseTime = Number(log.responseTime)
      const hasLatency = Number.isFinite(responseTime) && responseTime >= 0
      const timestamp = new Date(log.timestamp)
      const hasTimestamp = Number.isFinite(timestamp.getTime())
      const isWithinGraphRange =
        hasTimestamp && timestamp.getTime() >= Date.now() - 24 * 60 * 60 * 1000
      const hour = hasTimestamp
        ? Number(hourFormatter.format(timestamp))
        : null

      updateLiveState(current => {
        const requestsByHour = { ...current.requestsByHour }
        const latencyByHour = { ...current.latencyByHour }
        const errorsByStatus = { ...current.errorsByStatus }

        if (isWithinGraphRange && hour !== null) {
          requestsByHour[hour] = (requestsByHour[hour] || 0) + 1
          if (hasLatency) {
            const previousHour = latencyByHour[hour] || {
              total: 0,
              count: 0
            }
            latencyByHour[hour] = {
              total: previousHour.total + responseTime,
              count: previousHour.count + 1
            }
          }
        }

        if (statusCode >= 400) {
          errorsByStatus[statusCode] =
            (errorsByStatus[statusCode] || 0) + 1
        }

        return {
          ...current,
          requestCount: current.requestCount + 1,
          serverErrorCount:
            current.serverErrorCount + (statusCode >= 500 ? 1 : 0),
          errorCount: current.errorCount + (statusCode >= 400 ? 1 : 0),
          latencyTotal: current.latencyTotal + (hasLatency ? responseTime : 0),
          latencyCount: current.latencyCount + (hasLatency ? 1 : 0),
          requestsByHour,
          latencyByHour,
          errorsByStatus
        }
      })
    }

    const handleTopEndpoints = payload => {
      if (
        String(payload?.projectId || '') !== projectId ||
        !Array.isArray(payload?.endpoints)
      ) {
        return
      }
      updateLiveState(current => ({
        ...current,
        endpoints: payload.endpoints
      }))
    }

    socket.on('new-api-log', handleApiLog)
    socket.on('top-endpoints-update', handleTopEndpoints)
    return () => {
      socket.off('new-api-log', handleApiLog)
      socket.off('top-endpoints-update', handleTopEndpoints)
    }
  }, [projectId, dashboardData, projectSession])

  if (!projectId) {
    return (
      <div className='w-full bg-[#161022] p-6 text-white' role='alert'>
        <h1 className='text-2xl font-medium'>Project Dashboard Overview</h1>
        <p className='mt-3 text-gray-400'>
          A valid project ID is required to load this dashboard.
        </p>
      </div>
    )
  }

  if (statsQuery.isError && !dashboardData && !statsQuery.isLoading) {
    return (
      <DashboardError
        onRetry={statsQuery.refetch}
        isRetrying={statsQuery.isFetching}
      />
    )
  }

  const stats = dashboardData?.stats || {}
  const totalRequests = Number(stats.totalRequests) || 0
  const baseServerErrors = Number(stats.errorCount) || 0
  const successRate = Number(stats.successRate)
  const baseTotalErrors = Number.isFinite(Number(stats.totalErrors))
    ? Number(stats.totalErrors)
    : totalRequests && Number.isFinite(successRate)
      ? totalRequests * (1 - successRate / 100)
      : 0
  const displayedTotalRequests = totalRequests + currentLiveState.requestCount
  const displayedServerErrors =
    baseServerErrors + currentLiveState.serverErrorCount
  const displayedSuccessRate = displayedTotalRequests
    ? ((totalRequests -
        baseTotalErrors +
        currentLiveState.requestCount -
        currentLiveState.errorCount) /
        displayedTotalRequests) *
      100
    : 0
  const averageLatencyCount = totalRequests + currentLiveState.latencyCount
  const averageLatency = averageLatencyCount
    ? ((Number(stats.avgLatency) || 0) * totalRequests +
        currentLiveState.latencyTotal) /
      averageLatencyCount
    : 0

  const statsdata = [
    {
      title: 'Total Requests',
      value: displayedTotalRequests,
      icon: BsGraphUpArrow,
      gradient: 'bg-[#23104A]',
      textColor: 'text-[#5B13EC]'
    },
    {
      title: 'Error Count',
      value: displayedServerErrors,
      icon: BiErrorCircle,
      gradient: 'bg-[#301431]',
      textColor: 'text-[#F43F5E]'
    },
    {
      title: 'Avg Response Time',
      value: formatLatency(averageLatency),
      icon: BiTimer,
      gradient: 'bg-[#23104A]',
      textColor: 'text-[#5B13EC]'
    },
    {
      title: 'Success Rate',
      value: formatSuccessRate(displayedSuccessRate),
      icon: FaRegCircleCheck,
      gradient: 'bg-[#192134]',
      textColor: 'text-[#10B981]'
    }
  ]

  const requestsGraphData = Array.isArray(dashboardData?.requestsGraph)
    ? dashboardData.requestsGraph
    : []
  const latencyGraphData = Array.isArray(dashboardData?.latencyGraph)
    ? dashboardData.latencyGraph
    : []
  const hasLiveRequests = Object.keys(currentLiveState.requestsByHour).length > 0
  const requestPoints =
    requestsGraphData.length || hasLiveRequests
      ? normalizeRequests(requestsGraphData)
      : []
  const requests = requestPoints.map(point => ({
    ...point,
    requests:
      (Number(point.requests) || 0) +
      (currentLiveState.requestsByHour[point.hour] || 0)
  }))

  const baseRequestsByHour = Object.fromEntries(
    requestsGraphData.map(point => [point.hour, Number(point.requests) || 0])
  )
  const baseLatencyByHour = Object.fromEntries(
    latencyGraphData.map(point => [point.hour, Number(point.avgLatency) || 0])
  )
  const latencyHours = new Set([
    ...latencyGraphData.map(point => point.hour),
    ...Object.keys(currentLiveState.latencyByHour).map(Number)
  ])
  const latencyData =
    latencyHours.size > 0
      ? normalizeLatency(
          Array.from(latencyHours, hour => {
            const liveHour = currentLiveState.latencyByHour[hour]
            const baseCount = baseRequestsByHour[hour] || 0
            const liveCount = liveHour?.count || 0
            const count = baseCount + liveCount
            return {
              hour,
              avgLatency: count
                ? ((baseLatencyByHour[hour] || 0) * baseCount +
                    (liveHour?.total || 0)) /
                  count
                : baseLatencyByHour[hour] || 0
            }
          })
        )
      : []

  const errorCounts = new Map(
    (dashboardData?.errorDistribution || []).map(error => [
      Number(error.statusCode),
      {
        label: error.label,
        count: (Number(error.percentage) || 0) * baseTotalErrors / 100
      }
    ])
  )
  Object.entries(currentLiveState.errorsByStatus).forEach(([statusCode, count]) => {
    const existing = errorCounts.get(Number(statusCode))
    errorCounts.set(Number(statusCode), {
      label: existing?.label || 'Unknown Error',
      count: (existing?.count || 0) + count
    })
  })
  const displayedTotalErrors = baseTotalErrors + currentLiveState.errorCount
  const errorDistribution = Array.from(errorCounts, ([statusCode, error]) => ({
    statusCode,
    label: error.label,
    percentage: displayedTotalErrors
      ? (error.count / displayedTotalErrors) * 100
      : 0
  })).sort((a, b) => b.percentage - a.percentage)

  const topEndpoints =
    currentLiveState.endpoints || dashboardData?.endPoints || []
  const isInitialLoading = statsQuery.isLoading

  return (
    <div className='w-full bg-[#161022]'>
      <h1 className='text-[1.5rem] text-white p-3 sm:text-3xl font-[500]'>
        Project Dashboard Overview
      </h1>
      <div className='flex flex-col p-3 gap-8'>
        {isInitialLoading ? (
          <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6'>
            {[1, 2, 3, 4].map((_, index) => (
              <StatsCardShimmer key={index} />
            ))}
          </div>
        ) : (
          <StatsCard statsdata={statsdata} />
        )}
        <div className='flex flex-col md:flex-row gap-5'>
          {isInitialLoading ? (
            <ChartShimmer />
          ) : (
            <RequestsGraph requests={requests} />
          )}
          {isInitialLoading ? (
            <ChartShimmer />
          ) : (
            <LatencyGraph latencyData={latencyData} />
          )}
        </div>
        <div className='flex flex-col md:flex-row gap-5'>
          {isInitialLoading ? (
            <ErrorDistributionShimmer />
          ) : (
            <ErrorDistributionCard errors={errorDistribution} />
          )}
          {isInitialLoading ? (
            <TopEndpointsShimmer />
          ) : (
            <TopEndpointsCard endpoints={topEndpoints} />
          )}
        </div>
      </div>
    </div>
  )
}

export default ProjectDashOverview
