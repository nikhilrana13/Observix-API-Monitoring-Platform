import React, { useEffect, useState } from 'react'
import { BiErrorCircle, BiTimer } from 'react-icons/bi'
import { useSelector } from 'react-redux'
import StatsCard from './StatsCard'
import { BsGraphUpArrow } from 'react-icons/bs'
import { FaRegCircleCheck } from 'react-icons/fa6'
import {
  formatLatency,
  formatSuccessRate,
  normalizeLatency,
  normalizeRequests
} from '../../utils/Formaters'
import RequestsGraph from './RequestsGraph'
import ChartShimmer from '../chatbot/ChartShimmer'
import LatencyGraph from './LatencyGraph'
import ErrorDistributionCard from './ErrorDistributionCard'
import ErrorDistributionShimmer from './ErrorDistributionShimmer'
import TopEndpointsCard from './TopEndPointsCard'
import TopEndpointsShimmer from './TopEndPointShimmer'
import { useGetDashboardStatsQuery } from '@/redux/api/DashboardApi'
import DashboardShimmer from './DashboardShimmer'
import DashboardError from './DashboardError'
import ProjectsGrid from './ProjectsGrid'
import EmptyProjects from './EmptyProjects'
import { useNavigate } from 'react-router-dom'

const Dashboard = () => {
  const user = useSelector(state => state.Auth.user)
  const navigate = useNavigate()
  const statsQuery = useGetDashboardStatsQuery()
  const dashboardData = statsQuery?.data?.data
  const loading = statsQuery?.isLoading || statsQuery.isFetching
  const [stats, setStats] = useState({})
  const projects = dashboardData?.projects
 
  // console.log("dashboard data", dashboardData)
  // Fetch initial dashboard data using RTK Query
  useEffect(() => {
    if (!dashboardData) return
    setStats(dashboardData?.stats)
  }, [dashboardData])

  // stats data
  const statsdata = [
    {
      title: 'Total Projects',
      value: statsQuery?.isError ? '--' : stats?.totalProjects ?? 0,
      icon: BsGraphUpArrow,
      gradient: 'bg-[#23104A]',
      textColor: 'text-[#5B13EC]'
    },
    {
      title: 'Total Requests',
      value: statsQuery?.isError ? '--' : stats?.totalRequests ?? 0,
      icon: BsGraphUpArrow,
      gradient: 'bg-[#23104A]',
      textColor: 'text-[#5B13EC]'
    },
    {
      title: 'Error Count',
      value: statsQuery?.isError ? '--' : stats?.errorCount ?? 0,
      icon: BiErrorCircle,
      gradient: 'bg-[#301431]',
      textColor: 'text-[#F43F5E]'
    },
    {
      title: 'Avg Response Time',
      value: statsQuery?.isError ? '--' : formatLatency(stats?.avgLatency) ?? 0,
      icon: BiTimer,
      gradient: 'bg-[#23104A]',
      textColor: 'text-[#5B13EC]'
    },
    {
      title: 'Success Rate',
      value: statsQuery?.isError
        ? '--'
        : formatSuccessRate(stats?.successRate) ?? 0,
      icon: FaRegCircleCheck,
      gradient: 'bg-[#192134]',
      textColor: 'text-[#10B981]'
    }
  ]
 
 

  return (
    <div className='w-full bg-[#161022]'>
      <h1 className='text-[1.5rem] text-white p-3 sm:text-3xl font-[500]'>
        Welcome back, {user?.username || 'User'} 👋
      </h1>
      {/* stats cards */}
      <div className='flex flex-col p-3 gap-8'>
        {loading ? (
          <DashboardShimmer />
        ) : statsQuery?.isError ? (
          <DashboardError />
        ) : (
          <>
            <StatsCard statsdata={statsdata} />

            {projects.length > 0 ? (
              <ProjectsGrid projects={projects}  /> 
            ) : (
              <EmptyProjects onCreateProject={()=>navigate("/observix/projects")} />
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default Dashboard
