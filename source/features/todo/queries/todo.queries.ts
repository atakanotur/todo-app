import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { TodoAPI } from '../api/todo.api'
import { CreateTodoDTO, UpdateTodoDTO, Todo } from '../types/todo.types'

import { useTodoStore } from '../store/todo.store'
import { be } from 'zod/v4/locales'

export const todoQueryKeys = {
  all: ['todos'] as const,
  lists: () => [...todoQueryKeys.all, 'list'] as const,
  detail: (id: string) => [...todoQueryKeys.all, 'detail', id] as const,
}

export const useTodos = () => {
  const searchQuery = useTodoStore((state) => state.searchQuery)
  const statusFilter = useTodoStore((state) => state.statusFilter)

  return useQuery({
    queryKey: todoQueryKeys.lists(),
    queryFn: TodoAPI.getTodos,
    select: (todos) => {
      const filtered = todos.filter((item) => {
        const matchesSearch = item.title
          .toLowerCase()
          .includes(searchQuery.toLowerCase())

        const matchesStatus =
          statusFilter === 'all'
            ? true
            : statusFilter === 'completed'
              ? item.completed
              : !item.completed

        return matchesSearch && matchesStatus
      })

      return filtered
    },
  })
}

export const useTodo = (id: string) => {
  return useQuery({
    queryKey: todoQueryKeys.detail(id),
    queryFn: () => TodoAPI.getTodoById(id),
    enabled: !!id,
  })
}

export const useCreateTodo = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateTodoDTO) => TodoAPI.createTodo(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: todoQueryKeys.lists() })
    },
  })
}

type UpdateTodoContext = {
  previousTodo?: Todo
  previousDetail?: Todo
}

export const useUpdateTodo = () => {
  const queryClient = useQueryClient()

  return useMutation<Todo, Error, { id: string; data: UpdateTodoDTO }, UpdateTodoContext>({
    mutationFn: ({ id, data }) => TodoAPI.updateTodo(id, data),

    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: todoQueryKeys.lists() })
      await queryClient.cancelQueries({ queryKey: todoQueryKeys.detail(id) })

      const previousTodos = queryClient.getQueryData<Todo[]>(todoQueryKeys.lists())
      const previousTodo = previousTodos?.find((t) => t.id === id)
      const previousDetail = queryClient.getQueryData<Todo>(todoQueryKeys.detail(id))

      queryClient.setQueryData<Todo[]>(todoQueryKeys.lists(), (old) =>
        old?.map((todo) => (todo.id === id ? { ...todo, ...data } : todo))
      )

      if (previousDetail) {
        queryClient.setQueryData<Todo>(todoQueryKeys.detail(id), {
          ...previousDetail,
          ...data,
        })
      }

      return { previousTodo, previousDetail }
    },

    onError: (_err, variables, context) => {
      if (context?.previousTodo) {
        queryClient.setQueryData<Todo[]>(todoQueryKeys.lists(), (old) =>
          old?.map((todo) =>
            todo.id === variables.id ? context.previousTodo! : todo
          )
        )
      }
      if (context?.previousDetail) {
        queryClient.setQueryData<Todo>(
          todoQueryKeys.detail(variables.id),
          context.previousDetail
        )
      }
    },

    onSettled: (_data, _err, variables) => {
      queryClient.invalidateQueries({ queryKey: todoQueryKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: todoQueryKeys.detail(variables.id),
      })
    }
  })
}

type DeleteTodoContext = {
  previousTodo?: Todo
  previousIndex?: number
}

export const useDeleteTodo = () => {
  const queryClient = useQueryClient()

  return useMutation<void, Error, string, DeleteTodoContext>({
    mutationFn: (id) => TodoAPI.deleteTodo(id),

    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: todoQueryKeys.lists() })

      const previousTodos = queryClient.getQueryData<Todo[]>(todoQueryKeys.lists())
      const previousIndex = previousTodos?.findIndex((t) => t.id === id)
      const previousTodo =
        previousIndex !== undefined && previousIndex > -1
          ? previousTodos?.[previousIndex]
          : undefined

      queryClient.setQueryData<Todo[]>(todoQueryKeys.lists(), (old) =>
        old?.filter((todo) => todo.id !== id)
      )

      return { previousTodo, previousIndex }
    },

    onError: (_err, _id, context) => {
      if (!context?.previousTodo) return
      queryClient.setQueryData<Todo[]>(todoQueryKeys.lists(), (old) => {
        if (!old) return old
        const next = [...old]
        const insertAt = Math.min(context.previousIndex ?? next.length, next.length)
        next.splice(insertAt, 0, context.previousTodo!)
        return next
      })
    },

    onSettled: (_data, _err, id) => {
      queryClient.invalidateQueries({ queryKey: todoQueryKeys.lists() })
      queryClient.invalidateQueries({ queryKey: todoQueryKeys.detail(id) })
    },
  })
}
