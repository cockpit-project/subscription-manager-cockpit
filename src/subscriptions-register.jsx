/*
 * SPDX-License-Identifier: LGPL-2.1-or-later
 *
 * Copyright (C) 2016 Red Hat, Inc.
 */

import React, { useState } from "react";

import cockpit from "cockpit";

import { Button } from "@patternfly/react-core/dist/esm/components/Button";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox";
import { Flex } from "@patternfly/react-core/dist/esm/layouts/Flex";
import { Form, FormGroup } from "@patternfly/react-core/dist/esm/components/Form";
import { FormSelect, FormSelectOption } from "@patternfly/react-core/dist/esm/components/FormSelect";
import { InputGroup, InputGroupItem } from "@patternfly/react-core/dist/esm/components/InputGroup";
import { Radio } from "@patternfly/react-core/dist/esm/components/Radio";
import { TextInput } from "@patternfly/react-core/dist/esm/components/TextInput";
import { EyeIcon } from "@patternfly/react-icons/dist/esm/icons/eye-icon";
import { EyeSlashIcon } from "@patternfly/react-icons/dist/esm/icons/eye-slash-icon";

import subscriptionsClient from './subscriptions-client';
import * as Insights from './insights.jsx';

import { fmt_to_fragments } from "utils";

const _ = cockpit.gettext;

const PasswordInput = ({ id, value, onChange }) => {
    const [passwordHidden, setPasswordHidden] = useState(true);

    return (
        <InputGroup>
            <InputGroupItem isFill>
                <TextInput id={id}
                    type={passwordHidden ? "password" : "text"}
                    autoComplete="current-password"
                    value={value}
                    onChange={(_event, value) => onChange(value)}
                />
            </InputGroupItem>
            <InputGroupItem>
                <Button
                    id={id + "-toggle"}
                    variant="control"
                    onClick={() => setPasswordHidden(!passwordHidden)}
                    aria-label={passwordHidden ? _("Show password") : _("Hide password")}
                >
                    {passwordHidden ? <EyeIcon /> : <EyeSlashIcon />}
                </Button>
            </InputGroupItem>
        </InputGroup>
    );
};

/* Subscriptions: registration dialog body
 * Expected props:
 *   - onChange  callback to signal when the data has changed
 *   - properties as in defaultRegisterDialogSettings()
 */
class SubscriptionRegisterDialog extends React.Component {
    render() {
        let customURL;
        if (this.props.url === 'custom') {
            customURL = (
                <TextInput
                    id="subscription-register-url-custom"
                    value={this.props.server_url} onChange={(_event, value) => this.props.onChange('server_url', value)}
                />
            );
        }
        let proxy;
        if (this.props.proxy) {
            proxy = (
                <>
                    <FormGroup fieldId="subscription-proxy-server" label={_("Proxy Location")}>
                        <TextInput id="subscription-proxy-server"
                            placeholder={_("hostname:port")} value={this.props.proxy_server}
                            onChange={(_event, value) => this.props.onChange('proxy_server', value)}
                        />
                    </FormGroup>

                    <FormGroup fieldId="subscription-proxy-user" label={_("Proxy Username")}>
                        <TextInput id="subscription-proxy-user"
                            value={this.props.proxy_user}
                            onChange={(_event, value) => this.props.onChange('proxy_user', value)}
                        />
                    </FormGroup>

                    <FormGroup fieldId="subscription-proxy-password" label={_("Proxy Password")}>
                        <PasswordInput id="subscription-proxy-password"
                            value={this.props.proxy_password}
                            onChange={value => this.props.onChange('proxy_password', value)}
                        />
                    </FormGroup>
                </>
            );
        }
        const insights = [
            <FormGroup key="0" fieldId="subscription-insights" label={_("Insights")} hasNoPaddingTop>
                <Checkbox id="subscription-insights"
                    isChecked={this.props.insights}
                    label={ fmt_to_fragments(_("Connect this system to $0."), Insights.link) }
                    isDisabled={ false }
                    onChange={(_event, value) => this.props.onChange('insights', value)}
                />
                {(this.props.insights && !this.props.insights_detected) &&
                    <p>
                        { fmt_to_fragments(
                            _("The $0 package will be installed."),
                            <strong key={subscriptionsClient.insightsPackage}>
                                {subscriptionsClient.insightsPackage}
                            </strong>
                        )}
                    </p>}
            </FormGroup>,
        ];

        let credentials;
        if (this.props.register_method === "account") {
            credentials = (
                <>
                    <FormGroup fieldId="subscription-register-username" label={_("Username")}>
                        <TextInput id="subscription-register-username"
                            value={this.props.user}
                            onChange={(_event, value) => this.props.onChange('user', value)}
                        />
                    </FormGroup>
                    <FormGroup fieldId="subscription-register-password" label={_("Password")}>
                        <PasswordInput id="subscription-register-password"
                            value={this.props.password}
                            onChange={value => this.props.onChange('password', value)}
                        />
                    </FormGroup>
                    <FormGroup fieldId="subscription-register-org" label={_("Organization")}>
                        <TextInput id="subscription-register-org"
                            value={this.props.org}
                            onChange={(_event, value) => this.props.onChange('org', value)}
                        />
                    </FormGroup>
                </>
            );
        } else {
            credentials = (
                <>
                    <FormGroup fieldId="subscription-register-key" label={_("Activation Key")}>
                        <TextInput id="subscription-register-key"
                            placeholder={_("key_one,key_two")} value={this.props.activation_keys}
                            onChange={(_event, value) => this.props.onChange('activation_keys', value)}
                        />
                    </FormGroup>
                    <FormGroup fieldId="subscription-register-org" label={_("Organization ID")}>
                        <TextInput id="subscription-register-org"
                            value={this.props.org}
                            onChange={(_event, value) => this.props.onChange('org', value)}
                        />
                    </FormGroup>
                </>
            );
        }

        const urlEntries = {
            default: _("Default"),
            custom: _("Custom URL"),
        };
        return (
            <Form isHorizontal>
                <FormGroup fieldId="subscription-register-url" label={_("URL")} isStack>
                    <FormSelect key='urlSource'
                        onChange={(_event, value) => this.props.onChange('url', value)}
                        id="subscription-register-url" value={this.props.url}
                    >
                        <FormSelectOption value="default" label={urlEntries.default} />
                        <FormSelectOption value="custom" label={urlEntries.custom} />
                    </FormSelect>
                    {customURL}
                    <Checkbox id="subscription-proxy-use"
                        isChecked={this.props.proxy}
                        label={_("Use proxy server")}
                        onChange={(_event, value) => this.props.onChange('proxy', value)}
                    />
                    {proxy}
                </FormGroup>
                <FormGroup fieldId="subscription-register-method" label={_("Method")} isStack hasNoPaddingTop>
                    <Flex>
                        <Radio id="subscription-register-account-method"
                            name="subscription-register-account-method"
                            label={_("Account")}
                            onChange={() => this.props.onChange('register_method', 'account')}
                            isChecked={this.props.register_method === 'account'}
                        />
                        <Radio id="subscription-register-activation-key-method"
                            name="subscription-register-activation-key-method"
                            label={_("Activation key")}
                            onChange={() => this.props.onChange('register_method', 'activation-key')}
                            isChecked={this.props.register_method === 'activation-key'}
                        />
                    </Flex>
                    { credentials }
                </FormGroup>
                { insights }
            </Form>
        );
    }
}

export default SubscriptionRegisterDialog;
