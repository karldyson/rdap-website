#!/usr/bin/env perl
#
# Author: Karl Dyson <code@karld.uk>
# Last Updated: 2025-09-26
#
# Copyright 2025 Karl Dyson. All rights reserved.
#
# Licence
# =======
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#     http://www.apache.org/licenses/LICENSE-2.0
#
# See the LICENSE file for the full text of the license.
#
# Synopsis
# ========
#
# Very basic code that provides the output from a whois server via json
# such that it can be used in the RDAP page in the event that there is no
# RDAP server in IANA's boostrap file.
#

use strict;
use CGI;
use Time::HiRes qw/time/;
use JSON;

my $debug = 0;

our $errstr;

my $c = new CGI;

my $domain = $c->param('domain');
my $tld = (split(/\./, $domain))[-1];

my $startTime = time();
my @data = fetchFromHost("$tld.whois-servers.net", 43, $domain);
unless(scalar(@data) > 1) {
	print qq|Content-Type: application/json\r\n\r\n{"error":"$errstr"}|;
	exit;
}
my $endTime = time();

my @terse;
my @full;
for(@data) {
	push @terse, $_ if $_ !~ m/^#/;
	push @full, $_;
}

my $data;
$data->{whois}->{terse} = join("\n", @terse);
$data->{whois}->{full} = join("\n", @full);
$data->{whois}->{timing} = $endTime - $startTime;

my $json = encode_json($data);

print "Content-Type: application/json\r\n";
print "\r\n";

print $json;

#
# fetchFromHost takes three parameters; the host, the port and the domain to look up.
#
sub fetchFromHost {
	my $host = shift;
	my $port = shift;
	my $domain = shift;

	require IO::Socket::INET6;
	#my $socket = IO::Socket::INET6->new(PeerAddr => $host, PeerPort => $port, Proto => 'tcp') || die "unable to open socket to $host:$port: $!\n";
	my $socket = IO::Socket::INET6->new(PeerAddr => $host, PeerPort => $port, Proto => 'tcp');
	unless($socket) {
		$errstr = "unable to open socket to $host:$port: $!";
		return undef;
	}
	print "connection established to $host:$port...\n" if $debug;
	$socket->send("$domain\r\n") || die "unable to send to socket: $!\n";
	my @buffer;
	while(my $line = <$socket>) {
		chomp($line);
		push @buffer, $line;
	}
	print "got [@buffer]\n" if $debug;
	$socket->close;
	return @buffer;
}
