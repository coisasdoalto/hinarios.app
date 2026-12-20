import { render } from '@testing-library/react';
import { useHymnBooksSave } from '../../context/HymnBooks';
import getHymnBooks from '../../data/getHymnBooks';
import HinosECanticosPage, { getStaticProps } from '../../pages/hinos-e-canticos/[[...path]]';

// Tests live outside `pages/`, where Next would turn them into routes.
jest.mock('../../context/HymnBooks', () => ({ useHymnBooksSave: jest.fn() }));
jest.mock('../../data/getHymnBooks', () => jest.fn());
jest.mock('../../utils/hcRequest', () => ({ hcGet: jest.fn() }));
jest.mock('../../hooks/useAccess', () => ({
  useAccess: () => ({ canAccessHc: true, isLoading: true }),
}));
jest.mock('next/router', () => ({
  useRouter: () => ({ isReady: false, asPath: '/hinos-e-canticos/75-hino' }),
}));
jest.mock('@tanstack/react-query', () => ({ useQuery: () => ({}) }));
jest.mock('../../components/AccessLoading', () => ({ AccessLoading: () => null }));
jest.mock('../../components/HymnsList/HymnsList', () => () => null);
jest.mock('../../components/HymnBookUnavailable', () => ({ HymnBookUnavailable: () => null }));
jest.mock('../../components/HymnEditor', () => ({ AdminHymnEditor: () => null }));
jest.mock('../../pages/[hymnBook]/[slug]', () => () => null);

const publicHymnBooks = [{ slug: 'hinos-espirituais', name: 'Hinos Espirituais', index: [] }];

describe('HC shell page', () => {
  it('ships the public hymn books, so search keeps finding hymns outside HC', async () => {
    jest.mocked(getHymnBooks).mockResolvedValue(publicHymnBooks);

    const result = await getStaticProps({});

    expect(result).toEqual({ props: { hymnBooks: publicHymnBooks } });
  });

  it('saves the public hymn books on a direct load', () => {
    render(<HinosECanticosPage hymnBooks={publicHymnBooks} />);

    expect(useHymnBooksSave).toHaveBeenCalledWith(publicHymnBooks);
  });
});
