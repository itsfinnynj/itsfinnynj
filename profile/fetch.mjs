import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
const {username}=JSON.parse(readFileSync('profile/config.json'))
const token=process.env.GITHUB_TOKEN
if(!token){console.log('No GITHUB_TOKEN; skipping refresh.');process.exit(0)}
const query=`query($login:String!,$cursor:String){user(login:$login){followers{totalCount} contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount weekday}}}} repositories(first:100,after:$cursor,privacy:PUBLIC,ownerAffiliations:[OWNER],isFork:false){totalCount pageInfo{hasNextPage endCursor} nodes{stargazerCount languages(first:100,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}}}`
let cursor=null,stats,calendar,followers,stars=0
const languages={}
do{
  const response=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({query,variables:{login:username,cursor}})})
  const result=await response.json()
  if(!response.ok||result.errors)throw Error(result.errors?.[0].message||response.statusText)
  const {repositories,contributionsCollection:activity,followers:audience}=result.data.user
  followers=audience.totalCount
  calendar=activity.contributionCalendar
  for(const repo of repositories.nodes){
    stars+=repo.stargazerCount
    for(const {size,node} of repo.languages.edges)languages[node.name]=(languages[node.name]||0)+size
  }
  stats=[activity.totalCommitContributions,activity.totalPullRequestContributions,activity.totalIssueContributions,stars,repositories.totalCount]
  cursor=repositories.pageInfo.hasNextPage?repositories.pageInfo.endCursor:null
}while(cursor)
mkdirSync('profile/data',{recursive:true})
writeFileSync('profile/data/github.json',JSON.stringify({stats,calendar,languages,followers}))
