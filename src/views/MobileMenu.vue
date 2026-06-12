<template lang="pug">
    el-aside(class="mobile-menu")
        el-row
        el-col
            el-menu(:default-active="activeIndex" class="menu")
                .menu-title Мои курсы
                el-menu-item( v-for="link in links" :key="link.url" class="menu__item" 
                  :index="link.index" @click="updateCourse(link.id, link.group_id, link.division_id)")
                    RouterLink(:to="link.url" class="menu-links")
                        el-text(class="left_title") {{ link.title }}
                        el-text(class="left_subtitle") {{ link.subtitle }}
    </template>
    
    <script setup>
    import { RouterLink, useRouter } from 'vue-router'
    import { ref, watchEffect, onMounted } from 'vue'
    import { useLoginInfo } from '@/stores/logInfo'
    import { useGlobalStore } from '@/stores/globalStore'
    import scenarious from '@/Services/scenarious'
    
    const router = useRouter()
    const loginInfo = useLoginInfo()
    const globalStore = useGlobalStore()
    const activeIndex = ref('')
    const links = ref([])
    const groupCourses = ref()
    const allCourses = ref()
    
    watchEffect(() => {
        const matchingLink = links.value.find((link) => link.url === router.currentRoute.value.path)
        if (matchingLink && matchingLink.index != null) {
            activeIndex.value = String(matchingLink.index)
        }
    })
    
    const updateCourse = (id, group_id, division_id) => {
        if (id && group_id && division_id) {
            globalStore.getCourse(id, group_id, division_id)
        }
    }
    
    const getCurrentCourses = async () => {
        try {
            const response = await scenarious.getCourses();
            globalStore.group_courses = response.data.data.group_courses
            globalStore.allCourses = getAllCourses(globalStore.group_courses)

            groupCourses.value = response.data.data.group_courses
            allCourses.value = getAllCourses(groupCourses.value)
            
            links.value = mapCoursesToLinks(groupCourses.value);
            
            links.value.push({
                url: '/UserResultsPage',
                index: 'user-results',
                title: 'Мои результаты',
            })
            
            if (loginInfo.isReporter === 'division-reporter' || loginInfo.isReporter === 'group-reporter') {
                links.value.push(
                    { url: '/ReporterResults', index: 'reporter-mobile', title: 'Общие результаты' },
                    { url: '/Feedback', index: 'feedback-mobile', title: 'Обратная связь' }
                );

                if (globalStore.currentCourseId) {
                    const course = globalStore.allCourses.find(item => item.id === globalStore.currentCourseId);
                    globalStore.getCourse(course.id, course.group_id, course.division_id);
                } else {
                    globalStore.getCourse(links.value[0].id, links.value[0].group_id, links.value[0].division_id);
                    // router.push(links.value[0]?.url);
                }
            }
        } catch (error) {
            console.error(error);
        }
    }
    
    const mapCoursesToLinks = (group_courses) => {
        return group_courses.flatMap((group_course) => {
            return group_course.courses.map((course) => ({
                url: `/course/${course.id}`,
                index: String(course.id),
                id: course.id,
                title: course.title,
                subtitle: course.subtitle,
                group_id: group_course.group_id,
                division_id: group_course.division_id
            }));
        });
    }
    
    const getAllCourses = (group_courses) => {
        return group_courses.flatMap((group_course) => {
            return group_course.courses.map((course, index) => ({
                index: index,
                id: course.id,
                title: course.title,
                group_id: group_course.group_id,
                division_id: group_course.division_id
            }));
        });
    }
    getCurrentCourses()
    onMounted(() => {
        getCurrentCourses().then(() => {
            if (globalStore.currentCourseId) {
                const course = allCourses.value.find(item => item.id === globalStore.currentCourseId);
                globalStore.getCourse(course.id, course.group_id, course.division_id);
            } else {
                globalStore.getCourse(links.value[0].id, links.value[0].group_id, links.value[0].division_id);
                // router.push(links.value[0]?.url);
            }
        });
    })
    </script>
