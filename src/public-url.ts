declare global {
  var __NEXT_DATA__: {
    props: {
      initialProps: {
        csrfToken: string
      }
      pageProps: {
        initialState: {
          common: {
            user: {
              xToken: string
            } | null
          }
        }
      }
    }
  }
}

/**
 * 원하는 graphql 요청을 보냅니다.
 * @param query 요청 쿼리입니다.
 * @param variables 요청할 때 매개변수를 작성합니다.
 */
async function request(query: string, variables: any): Promise<{ data: any }> {
  const { csrfToken } = __NEXT_DATA__.props.initialProps
  const { user } = __NEXT_DATA__.props.pageProps.initialState.common

  const headers = new Headers({
    'Content-Type': 'application/json',
    'Csrf-Token': csrfToken,
  })
  if (user) headers.set('X-Token', user.xToken)

  const res = await fetch('https://playentry.org/graphql', {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
  })
  return res.json()
}

const CREATE_LECTURE = 'mutation($title:String,$categoryCode:String,$description:String,$goals:[String],$difficulty:Int,$requiredTime:Int,$studies:[JSON],$groupId:ID,$isOpen:Boolean){createLecture(title:$title,categoryCode:$categoryCode,description:$description,goals:$goals,difficulty:$difficulty,requiredTime:$requiredTime,studies:$studies,groupId:$groupId,isOpen:$isOpen){status,result}}'
const SELECT_LECTURE = 'query($id:ID!,$groupId:ID,$studentId:ID){lecture(id:$id,groupId:$groupId,studentId:$studentId){repStudy{doneProject{id}}}}'
const DELETE_LECTURE = 'mutation($id:ID!){deleteLecture(id:$id){status,result}}'

/**
 * 스터디를 만듭니다.
 * @param id 작품의 id입니다.
 */
async function createLecture(id: string): Promise<string> {
  const { data } = await request(CREATE_LECTURE, {
    title: ' ',
    categoryCode: 'etc',
    description: ' ',
    goals: [' '],
    difficulty: 1,
    requiredTime: 1,
    studies: [
      {
        injectOption: {
          objectEditable: true,
          pictureeditable: true,
          soundeditable: true,
          dataTableEnable: true,
          sceneEditable: true,
          messageEnable: true,
          variableEnable: true,
          listEnable: true,
          functionEnable: true,
          programmingMode: 0,
        },
        doneProject: id,
        availableBlocks: [],
        hints: [],
      },
    ]
  })
  return data.createLecture.result.id
}

/**
 * 스터디의 작품을 불러옵니다.
 * @param id 스터디의 id입니다.
 */
async function getStudyProject(id: string) {
  const { data } = await request(SELECT_LECTURE, { id })
  return data.lecture.repStudy.doneProject
}

/**
 * 스터디를 삭제합니다.
 * @param id 작품의 id입니다.
 */
async function deleteLecture(id: string) {
  const { data } = await request(DELETE_LECTURE, { id })
  return data.deleteLecture.result
}

/**
 * 작품의 사본을 만들고, 그 사본의 링크를 얻습니다.
 * @param id 작품의 id입니다.
 * @param onChangeStep 진행 단계가 변경될 때 호줄됩니다.
 */
async function getPublicUrl(id: string) {
  if (!__NEXT_DATA__.props.pageProps.initialState.common.user?.xToken) {
    alert('로그인 후 사용 가능합니다.')
    throw new Error('not logged in')
  }

  const studyId = await createLecture(id)
  const project = await getStudyProject(studyId)

  deleteLecture(studyId)
  return `https://playentry.org/project/${project.id}`
}

export default getPublicUrl
