import { useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';

export function useActorInitState() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  const actorQueryKey = ['actor', identity?.getPrincipal().toString()];
  const actorQueryState = queryClient.getQueryState(actorQueryKey);

  const isLoading = isFetching || (!actor && !actorQueryState?.error);
  const isError = !!actorQueryState?.error && !actor;
  const isReady = !!actor && !isFetching;

  const retryActorInit = () => {
    queryClient.invalidateQueries({ queryKey: actorQueryKey });
    queryClient.refetchQueries({ queryKey: actorQueryKey });
  };

  return {
    isLoading,
    isError,
    isReady,
    retryActorInit,
  };
}
