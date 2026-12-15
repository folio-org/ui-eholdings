import { render } from '@folio/jest-config-stripes/testing-library/react';

import UcConnectionStatus from './uc-connection-status';

describe('Given UcConnectionStatus', () => {
  it('should show nothing when Usage Consolidation is not set up', () => {
    const { container } = render(<UcConnectionStatus status={null} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('should show a checking label while the status loads', () => {
    const { getByText } = render(<UcConnectionStatus isLoading />);

    expect(getByText('ui-eholdings.settings.usageConsolidation.status.checking')).toBeDefined();
  });

  it('should show connected with a text label', () => {
    const { getByText, getByRole } = render(<UcConnectionStatus status={{ connected: true }} />);

    expect(getByRole('status')).toBeDefined();
    expect(getByText('ui-eholdings.settings.usageConsolidation.status')).toBeDefined();
    expect(getByText('ui-eholdings.settings.usageConsolidation.status.connected')).toBeDefined();
  });

  it('should show not working with the reason as text', () => {
    const { getByText } = render(
      <UcConnectionStatus status={{ connected: false, reason: 'authenticationFailed' }} />
    );

    expect(getByText('ui-eholdings.settings.usageConsolidation.status.notConnected')).toBeDefined();
    expect(getByText('ui-eholdings.settings.usageConsolidation.status.reason.authenticationFailed')).toBeDefined();
  });

  it('should show that the status is unavailable when the request fails', () => {
    const { getByText } = render(<UcConnectionStatus isError />);

    expect(getByText('ui-eholdings.settings.usageConsolidation.status.unavailable')).toBeDefined();
  });
});
